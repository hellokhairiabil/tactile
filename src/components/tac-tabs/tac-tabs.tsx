import { Component, Element, Event, type EventEmitter, h, Prop, State, Watch } from '@stencil/core';
import { prefersLessMotion, speedOf, tick } from '../../utils/motion';
import { followPointer, landedOnDraggable } from '../../utils/pointer';
import { frameLoop, Spring } from '../../utils/spring';
import { type Edges, scrollToShow, stretched, swipeTarget } from './tabs-logic';

const SWIPE_SLOP = 8; // px
const REACH = 96; // px a finger moves a panel to bring in the next one
const NUDGE = 1 / 3; // how far beside its place a panel starts after a tap, as a share of that
const RESISTANCE = 0.25; // past the first and last tab
const PEEK = 36; // px of the neighbour that stays in view
const still = (stiffness: number) => 2 * Math.sqrt(stiffness); // damping without any bounce
const [FRONT, BACK] = [700, 240]; // the front edge of the mark is quicker than the back
const [ENTER, LEAVE] = [300, 1600]; // the old panel is gone early, so two texts never sit on top of each other

const spring = (value: number, target: number, stiffness: number, velocity = 0) => {
  const made = new Spring(value, target, stiffness, still(stiffness));
  made.velocity = velocity;
  return made;
};

/** Where a panel is: `x` is 0 in place, -1 is a full swipe to the left of it and 1 to the right. */
interface Panel {
  el: HTMLElement;
  x: Spring;
  shown: Spring;
}

/**
 * @slot - Satu `tac-tab` untuk setiap tab.
 */
@Component({ tag: 'tac-tabs', styleUrl: 'tac-tabs.css', shadow: true })
export class TacTabs {
  @Element() el!: HTMLElement;

  /** Nama kumpulan tab untuk screen reader. */
  @Prop() label = '';

  /**
   * Index tab yang terbuka, mulai dari 0.
   * @min 0
   * @max 3
   */
  @Prop({ mutable: true, reflect: true }) selected = 0;

  /** Dikirim saat user pindah tab lewat tap, swipe, atau keyboard. Isinya index tab itu, mulai dari 0. */
  @Event() tacChange!: EventEmitter<number>;

  @State() private headings: string[] = [];

  private list!: HTMLElement;
  private mark!: HTMLElement;
  private stage!: HTMLElement;
  private panels: Panel[] = [];
  private pressed?: PointerEvent;
  private swiping = false;
  private instant = true;
  private previous = 0;
  private left = new Spring(0);
  private right = new Spring(0);
  private height = new Spring(0);
  private scroll = new Spring(0);
  private readonly sizes = new ResizeObserver(() => this.settle(true));
  private readonly names = new MutationObserver(() => this.readHeadings());
  private readonly loop = frameLoop(seconds => {
    const dt = seconds / speedOf(this.el);
    const moving = this.springs.map(each => each.step(dt)).includes(true);
    this.show();
    return moving;
  });

  connectedCallback() {
    this.names.observe(this.el, { subtree: true, attributeFilter: ['heading'] });
    this.watchSizes();
  }

  disconnectedCallback() {
    this.loop.stop();
    this.sizes.disconnect();
    this.names.disconnect();
  }

  componentDidRender() {
    this.settle(this.instant);
    this.instant = false;
  }

  @Watch('selected')
  onSelected(_?: number, previous = 0) {
    this.previous = previous;
    this.panels.forEach(({ el }, i) => {
      el.inert = i !== this.current;
      el.tabIndex = i === this.current ? 0 : -1;
      if (i === this.current) el.style.visibility = ''; // not a frame later, or a quick Tab goes past it
    });
  }

  private get current(): number {
    return Math.min(this.panels.length - 1, Math.max(0, Math.round(this.selected) || 0));
  }

  private get springs(): Spring[] {
    return [this.left, this.right, this.height, this.scroll, ...this.panels.flatMap(({ x, shown }) => [x, shown])];
  }

  private onPanels(slot: HTMLSlotElement) {
    const known = new Map(this.panels.map(panel => [panel.el, panel]));
    this.panels = (slot.assignedElements() as HTMLElement[]).map(el => known.get(el) ?? { el, x: new Spring(1), shown: new Spring(0) });
    this.instant = true;
    this.readHeadings();
    this.onSelected();
    this.watchSizes();
  }

  private readHeadings() {
    this.headings = this.panels.map(({ el }) => el.getAttribute('heading') ?? '');
  }

  private watchSizes() {
    this.sizes.disconnect();
    if (this.list) [this.list, ...this.panels.map(({ el }) => el)].forEach(el => this.sizes.observe(el));
  }

  private get tabs(): NodeListOf<HTMLElement> {
    return this.list.querySelectorAll('[role=tab]');
  }

  private edgesOf(index: number): Edges {
    const { offsetLeft, offsetWidth } = this.tabs[index];
    return { left: offsetLeft, right: offsetLeft + offsetWidth };
  }

  /** Sends everything to where it belongs for the selected tab, from wherever it is now. */
  private settle(instant = false) {
    if (this.swiping || !this.panels.length || this.tabs.length !== this.panels.length) return; // not rendered yet
    const edges = this.edgesOf(this.current);
    const toRight = edges.left > this.left.value;
    this.left = spring(this.left.value, edges.left, toRight ? BACK : FRONT, this.left.velocity);
    this.right = spring(this.right.value, edges.right, toRight ? FRONT : BACK, this.right.velocity);
    this.height = spring(this.height.value, this.panels[this.current].el.offsetHeight, ENTER, this.height.velocity);
    const reach = scrollToShow(edges, { scroll: this.list.scrollLeft, width: this.list.clientWidth }, PEEK);
    this.scroll = spring(this.list.scrollLeft, Math.min(reach, this.list.scrollWidth - this.list.clientWidth), ENTER);
    this.panels.forEach((panel, i) => {
      const side = Math.sign(i - this.current);
      if (panel.shown.value < 0.01) panel.x.jump((side || Math.sign(i - this.previous)) * NUDGE); // nobody sees it move
      const rest = side * Math.max(NUDGE, Math.abs(panel.x.value));
      panel.x = spring(panel.x.value, rest, ENTER, panel.x.velocity);
      panel.shown = spring(panel.shown.value, Number(side === 0), side === 0 ? ENTER : LEAVE);
    });
    if (instant || prefersLessMotion()) this.springs.forEach(each => each.jump(each.target));
    if (instant) this.show();
    else this.loop.start();
  }

  private show() {
    this.mark.style.clipPath = `inset(0 calc(100% - ${this.right.value}px) 0 ${this.left.value}px round var(--tac-radius))`;
    this.stage.style.height = `${this.height.value}px`;
    if (this.scroll.value !== this.scroll.target || this.scroll.velocity) this.list.scrollLeft = this.scroll.value;
    for (const { el, x, shown } of this.panels) {
      const visible = Math.min(1, Math.max(0, shown.value));
      el.style.translate = x.value ? `${x.value * REACH}px` : '';
      el.style.opacity = visible === 1 ? '' : `${visible}`;
      el.style.visibility = visible ? '' : 'hidden';
    }
  }

  private select(index: number, instant = false) {
    if (index === this.current) return this.settle();
    this.instant = instant;
    this.selected = index;
    tick();
    this.tacChange.emit(index);
  }

  private onKeyDown(event: KeyboardEvent) {
    const last = this.panels.length - 1;
    const targets: Record<string, number> = {
      ArrowRight: this.current === last ? 0 : this.current + 1,
      ArrowLeft: this.current === 0 ? last : this.current - 1,
      Home: 0,
      End: last,
    };
    if (!(event.key in targets)) return;
    event.preventDefault();
    this.select(targets[event.key], true); // at once: keys get pressed too often to wait for
    this.tabs[this.current].focus({ preventScroll: true });
  }

  // A mouse selects text here, so only a finger or a pen can swipe.
  private onPress(event: PointerEvent) {
    if (event.pointerType !== 'mouse' && event.isPrimary && !landedOnDraggable(event)) this.pressed = event;
  }

  private onMove(event: PointerEvent) {
    if (!this.pressed || this.swiping || event.pointerId !== this.pressed.pointerId) return;
    if (Math.abs(event.clientX - this.pressed.clientX) < SWIPE_SLOP) return;
    this.pressed = undefined;
    this.swipe(event);
  }

  private swipe(event: PointerEvent) {
    const from = this.current;
    const last = this.panels.length - 1;
    let progress = 0;
    this.swiping = true;
    this.loop.stop();
    this.panels.forEach(({ x, shown }) => [x, shown].forEach(each => each.jump(each.value)));
    const start = this.panels[from].x.value;
    followPointer(event, {
      move: dx => {
        const pull = start + dx / REACH;
        const beyond = (from === 0 && pull > 0) || (from === last && pull < 0);
        progress = beyond ? -pull * RESISTANCE : Math.min(1, Math.max(-1, -pull));
        this.follow(from, beyond ? from : from + Math.sign(progress), progress);
      },
      end: ({ vx, cancelled }) => {
        this.swiping = false;
        const target = cancelled ? from : swipeTarget(from, this.panels.length, progress, vx);
        this.panels.forEach(({ x }) => (x.velocity = cancelled ? 0 : (vx * 1000) / REACH));
        this.select(target);
      },
    });
  }

  /** Puts everything exactly as far as the finger is between two tabs. */
  private follow(from: number, to: number, progress: number) {
    const share = Math.abs(progress);
    this.panels.forEach(({ x, shown }, i) => {
      if (i === from) [x.jump(-progress), shown.jump(to === from ? 1 : 1 - Math.min(1, share * 1.4))];
      else if (i === to) [x.jump(Math.sign(progress) - progress), shown.jump(Math.max(0, share * 1.4 - 0.4))];
      else shown.jump(0);
    });
    if (to !== from) {
      const { left, right } = stretched(this.edgesOf(from), this.edgesOf(to), share);
      this.left.jump(left);
      this.right.jump(right);
      const [a, b] = [this.panels[from].el.offsetHeight, this.panels[to].el.offsetHeight];
      this.height.jump(a + (b - a) * share);
    }
    this.show();
  }

  render() {
    const { headings, current, label } = this;
    return [
      <div class="list" role="tablist" aria-label={label || undefined} ref={el => (this.list = el!)} onKeyDown={e => this.onKeyDown(e)}>
        {headings.map((heading, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            class="tab"
            aria-selected={i === current ? 'true' : 'false'}
            tabindex={i === current ? 0 : -1}
            ref={el => el && Object.assign(el, { ariaControlsElements: [this.panels[i].el] })}
            onClick={e => this.select(i, e.detail === 0)}
          >
            <span data-text={heading}>{heading}</span>
          </button>
        ))}
        {/* The same labels in the active style. Only the part under the mark shows, so the colour changes exactly there. */}
        <div class="mark" aria-hidden="true" ref={el => (this.mark = el!)}>
          {headings.map((heading, i) => (
            <span class="tab" key={i}>
              <span data-text={heading}>{heading}</span>
            </span>
          ))}
        </div>
      </div>,
      <div
        class="stage"
        ref={el => (this.stage = el!)}
        onPointerDown={e => this.onPress(e)}
        onPointerMove={e => this.onMove(e)}
        onPointerUp={() => (this.pressed = undefined)}
        onPointerCancel={() => (this.pressed = undefined)}
      >
        <slot onSlotchange={e => this.onPanels(e.target as HTMLSlotElement)} />
      </div>,
    ];
  }
}
