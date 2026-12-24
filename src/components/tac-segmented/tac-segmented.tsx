import { AttachInternals, Component, Element, Event, type EventEmitter, h, Host, Prop, State } from '@stencil/core';
import { prefersLessMotion, speedOf, tick } from '../../utils/motion';
import { followPointer, type Release } from '../../utils/pointer';
import { frameLoop, Spring } from '../../utils/spring';
import { nearest, type Option, parseOptions, type Rect, thumbAt } from './segmented-logic';

const PROJECTION_MS = 100; // how far a flick carries
const DRAG_SLOP = 4;
const KEYS = ['x', 'y', 'width', 'height'] as const;

@Component({
  tag: 'tac-segmented',
  styleUrls: ['../tac-slider/field.css', 'tac-segmented.css'],
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class TacSegmented {
  @Element() el!: HTMLElement;

  /** Teks di atas pilihan. */
  @Prop() label = '';

  /** Daftar pilihan. Sebagai atribut, pisahkan dengan koma. Lewat JavaScript bisa juga array berisi teks atau `{ value, label }`. */
  @Prop() options: string | (string | Option)[] = [];

  /** Pilihan yang aktif. */
  @Prop({ mutable: true, reflect: true }) value = '';

  /** Nama field saat dikirim lewat form. */
  @Prop({ reflect: true }) name?: string;

  /** Pilihan tidak bisa diubah. */
  @Prop({ reflect: true }) disabled = false;

  /** Dikirim saat user memilih yang lain. Isinya `value` pilihan itu. */
  @Event() tacChange!: EventEmitter<string>;

  @AttachInternals() internals!: ElementInternals;

  @State() private blocked = false; // by a <fieldset disabled> around it

  private initial = '';
  private track?: HTMLElement;
  private thumb?: HTMLElement;
  private observer?: ResizeObserver;
  private dragging = false;
  private placed = false;
  private instant = false;
  private readonly springs = { x: new Spring(0, 0, 420, 38), y: new Spring(0, 0, 420, 38), width: new Spring(0, 0, 420, 38), height: new Spring(0, 0, 420, 38) };
  private readonly loop = frameLoop(seconds => {
    let moving = false;
    for (const key of KEYS) moving = this.springs[key].step(seconds / speedOf(this.el)) || moving;
    this.paint();
    return moving;
  });

  componentWillLoad() {
    this.initial = this.value;
  }

  componentDidLoad() {
    let frame = 0;
    // Waits a frame, because stacking changes the size being observed.
    this.observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => this.layout(false));
    });
    this.observe();
  }

  componentDidRender() {
    this.internals.setFormValue(this.value);
    this.layout(!this.instant);
    this.instant = false;
    this.observe();
  }

  connectedCallback() {
    this.observe();
    if (this.placed) this.loop.start(); // it was moved in the page, maybe halfway through
  }

  disconnectedCallback() {
    this.observer?.disconnect();
    this.loop.stop();
  }

  formResetCallback() {
    this.value = this.initial;
  }

  formDisabledCallback(disabled: boolean) {
    this.blocked = disabled;
  }

  private observe() {
    this.track?.querySelectorAll(':scope > label > span').forEach(span => this.observer?.observe(span));
    if (this.track) this.observer?.observe(this.track);
  }

  private get items(): Option[] {
    return parseOptions(this.options);
  }

  private rects(): Rect[] {
    return Array.from(this.track!.querySelectorAll<HTMLElement>(':scope > label')).map(el => ({
      x: el.offsetLeft,
      y: el.offsetTop,
      width: el.offsetWidth,
      height: el.offsetHeight,
    }));
  }

  /** Stacks the options when they don't fit side by side, going by the width of the words. */
  private fit() {
    const track = this.track!;
    let needed = track.offsetWidth - track.clientWidth;
    for (const label of Array.from(track.querySelectorAll<HTMLElement>(':scope > label'))) {
      const style = getComputedStyle(label);
      const padding = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      needed += Math.max(parseFloat(style.minWidth), label.querySelector('span')!.offsetWidth + padding);
    }
    needed += 2 * parseFloat(getComputedStyle(track).paddingLeft);
    track.classList.toggle('stacked', needed > track.offsetWidth);
  }

  private layout(animate: boolean) {
    if (!this.track?.offsetWidth || this.dragging) return;
    this.fit();
    const rect = this.rects()[this.items.findIndex(o => o.value === this.value)];
    if (!rect) {
      this.placed = false;
      this.loop.stop();
      this.thumb!.style.clipPath = 'inset(50%)';
      return;
    }
    const glide = animate && this.placed && !prefersLessMotion();
    if (this.placed && KEYS.every(key => this.springs[key].target === rect[key])) return;
    this.placed = true;
    this.moveTo(rect, glide);
  }

  private moveTo(rect: Rect, glide: boolean) {
    for (const key of KEYS) {
      if (glide) this.springs[key].target = rect[key];
      else this.springs[key].jump(rect[key]);
    }
    if (glide) return this.loop.start();
    this.loop.stop();
    this.paint();
  }

  private paint() {
    const { x, y, width, height } = this.springs;
    const thumb = this.thumb!;
    const right = thumb.offsetWidth - x.value - width.value;
    const bottom = thumb.offsetHeight - y.value - height.value;
    thumb.style.clipPath = `inset(${y.value}px ${right}px ${bottom}px ${x.value}px round var(--tac-radius-s))`;
  }

  private choose(value: string) {
    if (value === this.value) return;
    this.value = value;
    this.internals.setFormValue(value); // before the event, whose listeners may read the form
    this.tacChange.emit(value);
  }

  private onPointerDown(event: PointerEvent) {
    const items = this.items;
    const start = items.findIndex(o => o.value === this.value);
    const label = (event.target as HTMLElement).closest('label');
    // Only the thumb can be picked up. The other options are a plain tap.
    if (this.dragging || this.disabled || this.blocked || event.button !== 0 || start < 0 || !label?.hasAttribute('data-checked')) return;

    const axis = this.track!.classList.contains('stacked') ? 'y' : 'x';
    const rects = this.rects();
    const size = axis === 'x' ? 'width' : 'height';
    const from = this.springs[axis].value + this.springs[size].value / 2; // may still be on its way
    let centre = from;
    let over = start;
    followPointer(event, {
      move: (dx, dy) => {
        const distance = axis === 'x' ? dx : dy;
        if (!this.dragging && Math.abs(distance) < DRAG_SLOP) return;
        this.dragging = true;
        centre = from + distance;
        this.moveTo(thumbAt(rects, centre, axis), false);
        const next = nearest(rects, centre, axis);
        if (next !== over) tick();
        over = next;
      },
      end: release => this.drop(release, rects, centre, start, axis),
    });
  }

  private drop({ vx, vy, cancelled }: Release, rects: Rect[], centre: number, start: number, axis: 'x' | 'y') {
    if (!this.dragging) return;
    this.dragging = false;
    const velocity = axis === 'x' ? vx : vy;
    const landing = cancelled ? start : nearest(rects, centre + velocity * PROJECTION_MS, axis);
    const glide = !prefersLessMotion();
    if (glide) this.springs[axis].velocity = velocity * 1000;
    this.moveTo(rects[landing], glide);
    this.choose(this.items[landing].value);
  }

  render() {
    const items = this.items;
    return (
      <Host>
        <div class="label" id="label">
          {this.label}
        </div>
        <div
          class="track"
          role="radiogroup"
          aria-labelledby="label"
          ref={el => (this.track = el)}
          onPointerDown={e => this.onPointerDown(e)}
          // Moving a selection by keyboard is instant.
          onKeyDown={() => (this.instant = true)}
          onPointerUp={() => (this.instant = false)}
        >
          {items.map(option => (
            <label key={option.value} class="option" data-checked={option.value === this.value}>
              <input
                type="radio"
                name="option"
                value={option.value}
                checked={option.value === this.value}
                disabled={this.disabled || this.blocked}
                onChange={() => this.choose(option.value)}
              />
              <span>{option.label}</span>
            </label>
          ))}
          {/* A second copy in the selected style, clipped to the thumb, so words change colour exactly at its edge. */}
          <div class="thumb" aria-hidden="true" ref={el => (this.thumb = el)}>
            {items.map(option => (
              <div key={option.value} class="option">
                <span>{option.label}</span>
              </div>
            ))}
          </div>
        </div>
      </Host>
    );
  }
}
