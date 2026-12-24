import { Component, Element, h, Host, Listen, Prop, State } from '@stencil/core';
import { prefersLessMotion, speedOf, tick } from '../../utils/motion';
import { frameLoop, Spring } from '../../utils/spring';
import { fit, layOut, type Slot } from './dock-logic';

const TAP_SLOP = 8; // px a finger may move and still be tapping
const REACH = 56; // px above or below the bar where a sliding finger still counts
const MARGIN = 8; // px the grown bar keeps from the sides of the component
const STANDS_AT = 0.85; // where items grow from, matches the CSS

const nameOf = (item: HTMLElement) => (item as { label?: string }).label || item.ariaLabel || item.textContent!.trim();

/**
 * @slot - Isi dock: `tac-icon-button`, atau `<button>` dan `<a>` biasa. Label di atasnya diambil dari nama masing-masing.
 */
@Component({ tag: 'tac-dock', styleUrl: 'tac-dock.css', shadow: true })
export class TacDock {
  @Element() el!: HTMLElement;

  /** Nama dock-nya, dibacakan oleh screen reader. */
  @Prop() label = '';

  /**
   * Ukuran item yang ada di bawah pointer. 1 berarti tidak membesar.
   * @min 1
   * @max 2
   * @step 0.05
   */
  @Prop() scale = 1.5;

  /**
   * Sejauh apa item di sekitarnya ikut membesar. Menyempit sendiri kalau ruangnya tidak cukup.
   * @min 40
   * @max 160
   * @step 5
   * @unit px
   */
  @Prop() spread = 110;

  @State() private aimed?: HTMLElement;

  private bar!: HTMLElement;
  private face!: HTMLElement;
  private tip!: HTMLElement;
  private items: HTMLElement[] = [];
  private slots: (Slot & { height: number })[] = [];
  private finger?: { id: number; startX: number };
  private slid = false;
  private walking = false; // the keyboard is pointing, not a hand

  private readonly pointer = new Spring(0, 0, 1600, 70); // stiff, so the wave stays with the hand
  private readonly power = new Spring(0, 0, 400, 36); // 0 is at rest, 1 is fully grown
  private readonly tipX = new Spring(0, 0, 1600, 70);

  private readonly moving = frameLoop(seconds => {
    const time = seconds / speedOf(this.el);
    const still = [this.pointer, this.power, this.tipX].map(spring => !spring.step(time));
    this.place();
    return still.includes(false);
  });

  private readonly resizes = new ResizeObserver(() => this.measure());

  connectedCallback() {
    if (this.bar) this.watchSize();
  }

  disconnectedCallback() {
    this.resizes.disconnect();
    this.moving.stop();
  }

  componentDidLoad() {
    this.watchSize();
  }

  private watchSize() {
    this.resizes.observe(this.el);
    this.resizes.observe(this.bar);
  }

  // The offset sizes ignore transforms. Measuring the grown boxes would feed the growth back into itself.
  private measure() {
    this.items = Array.from(this.el.children) as HTMLElement[];
    this.slots = this.items.map(({ offsetLeft: left, offsetWidth: width, offsetHeight: height }) => ({ left, width, height }));
    this.place();
  }

  private place() {
    const width = this.bar.offsetWidth;
    const fullWidth = this.el.offsetWidth;
    const tipHalf = this.tip.offsetWidth / 2;
    const { grow, spread } = fit(this.scale, this.spread, fullWidth - width - 2 * MARGIN);
    const { items, left, right } = layOut(this.slots, this.pointer.value, grow * this.power.value, spread);
    this.items.forEach(({ style }, i) => {
      style.translate = `${items[i].shift}px`;
      style.scale = `${items[i].scale}`;
    });
    this.face.style.transform = `translateX(${(left + right) / 2}px) scaleX(${1 + (right - left) / width})`;

    const at = this.items.indexOf(this.aimed!);
    if (at < 0) return;
    const slot = this.slots[at];
    this.tipX.target = Math.min(fullWidth - tipHalf, Math.max(tipHalf, slot.left + slot.width / 2 + items[at].shift));
    const lift = Math.max(0, (items[at].scale - 1) * slot.height * STANDS_AT - MARGIN);
    this.tip.style.translate = `calc(${this.tipX.value}px - 50%) ${-lift}px`;
  }

  /** Points at `x`, counted from the left side of the component. */
  private pointAt(x: number) {
    const calm = prefersLessMotion();
    if (calm || !this.power.value) this.pointer.jump(x);
    this.pointer.target = x;
    this.power.target = calm ? 0 : 1;
    const last = this.slots.length - 1;
    const i = this.slots.findIndex(({ left, width }, at) => at === last || x < left + width);
    this.aim(this.items[i]);
    if (calm) this.tipX.jump(this.tipX.target);
    this.moving.start();
  }

  private aim(item?: HTMLElement) {
    if (item === this.aimed) return;
    if (this.finger && this.aimed && item) tick(); // you can feel the items go by
    this.aimed?.removeAttribute('data-aimed');
    item?.setAttribute('data-aimed', '');
    const appears = !this.aimed;
    this.aimed = item;
    if (!item) return;
    this.tip.textContent = nameOf(item);
    this.place();
    if (appears || prefersLessMotion()) this.tipX.jump(this.tipX.target);
  }

  private rest() {
    this.aim();
    this.power.target = 0;
    this.moving.start();
  }

  private centreOf(item: HTMLElement) {
    const { left, width } = this.slots[this.items.indexOf(item)];
    return left + width / 2;
  }

  private onPointerDown(event: PointerEvent) {
    if (this.finger) return; // one finger at a time
    this.slid = false;
    if (event.pointerType === 'mouse') return;
    this.finger = { id: event.pointerId, startX: event.clientX };
    this.pointAt(event.clientX - this.el.getBoundingClientRect().left);
  }

  private onPointerMove(event: PointerEvent) {
    this.walking = false;
    const { left, top, bottom } = this.el.getBoundingClientRect();
    if (event.pointerType === 'mouse') return this.pointAt(event.clientX - left);
    if (event.pointerId !== this.finger?.id) return;
    this.slid ||= Math.abs(event.clientX - this.finger.startX) > TAP_SLOP;
    if (event.clientY > top - REACH && event.clientY < bottom + REACH) this.pointAt(event.clientX - left);
    else this.rest();
  }

  private onPointerUp(event: PointerEvent) {
    if (event.pointerId !== this.finger?.id) return;
    const { aimed } = this;
    this.finger = undefined;
    this.rest();
    // The browser only clicks for a tap. A slide ends on another item than it began, so that one is ours.
    if (event.type === 'pointerup' && this.slid) aimed?.click();
  }

  @Listen('click', { capture: true })
  onClick(event: MouseEvent) {
    // A very short slide can still count as a tap for the browser, on the item where it began.
    if (!this.slid || !event.isTrusted || !event.detail) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  @Listen('focusin')
  onFocusIn(event: FocusEvent) {
    const item = this.items.find(other => other.contains(event.target as Node));
    if (!item || !(event.composedPath()[0] as Element).matches(':focus-visible')) return;
    this.walking = true;
    this.pointAt(this.centreOf(item));
  }

  @Listen('focusout')
  onFocusOut() {
    // A click moves the focus too, but the mouse is still there.
    if (this.walking) this.rest();
    this.walking = false;
  }

  @Listen('keydown')
  onKeyDown(event: KeyboardEvent) {
    const at = this.items.findIndex(item => item.contains(event.target as Node));
    const to: Partial<Record<string, number>> = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: this.items.length - 1 };
    const next = this.items[to[event.key] ?? -1];
    if (!next) return;
    event.preventDefault();
    next.focus();
  }

  render() {
    return (
      <Host
        role="group"
        aria-label={this.label || undefined}
        onPointerDown={(e: PointerEvent) => this.onPointerDown(e)}
        onPointerMove={(e: PointerEvent) => this.onPointerMove(e)}
        onPointerUp={(e: PointerEvent) => this.onPointerUp(e)}
        onPointerCancel={(e: PointerEvent) => this.onPointerUp(e)}
        onPointerLeave={(e: PointerEvent) => e.pointerType === 'mouse' && this.rest()}
      >
        <div class="bar" ref={el => (this.bar = el!)}>
          <div class="face" ref={el => (this.face = el!)} />
          <slot onSlotchange={() => this.measure()} />
        </div>
        <span class="tip" aria-hidden="true" data-shown={this.aimed ? '' : undefined} ref={el => (this.tip = el!)} />
      </Host>
    );
  }
}
