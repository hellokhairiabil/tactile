import { AttachInternals, Component, Element, Event, type EventEmitter, h, Host, Prop, State } from '@stencil/core';
import { prefersLessMotion, speedOf, tick } from '../../utils/motion';
import { frameLoop, Spring } from '../../utils/spring';
import { snap, withUnit } from '../tac-slider/slider-logic';
import { format, parse, placesOf, type Reel, roll } from './stepper-logic';

const HOLD_DELAY = 400;
const FIRST_REPEAT = 180;
const FASTEST_REPEAT = 50;
const PAGE = 10; // steps for PageUp and PageDown
const MAX_LAG = 1.5; // cells a column may trail behind, so fast taps never pile up
const CELL = 1.4; // em, matches the CSS

interface Column extends Reel {
  el: HTMLElement;
  strip: HTMLElement;
  spring: Spring;
}

@Component({
  tag: 'tac-stepper',
  styleUrls: ['../tac-slider/field.css', 'tac-stepper.css'],
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class TacStepper {
  @Element() el!: HTMLElement;

  /** Teks di atas angka. */
  @Prop() label = '';

  /**
   * Angka sekarang.
   * @min 0
   * @max 20
   */
  @Prop({ mutable: true, reflect: true }) value = 1;

  /** Angka paling kecil. */
  @Prop() min = 0;

  /** Angka paling besar. */
  @Prop() max = 99;

  /** Besar satu langkah. */
  @Prop() step = 1;

  /** Satuan di sebelah angka, misalnya `piring`. */
  @Prop() unit = '';

  /** Nama field saat dikirim lewat form. */
  @Prop({ reflect: true }) name?: string;

  /** Stepper tidak bisa dipakai. */
  @Prop({ reflect: true }) disabled = false;

  /** Dikirim setiap user mengubah angkanya. */
  @Event() tacChange!: EventEmitter<number>;

  @AttachInternals() internals!: ElementInternals;

  @State() private blocked = false; // by a <fieldset disabled> around it

  private initial = 1;
  private input?: HTMLInputElement;
  private area?: HTMLElement;
  private digits?: HTMLElement;
  private status?: HTMLElement;
  private columns: Column[] = [];
  private drawn?: number;
  private instant = false;
  private typing = false;
  private timer = 0;
  private repeated = false;
  private readonly nudge = new Spring(0, 0, 600, 18);
  private readonly loop = frameLoop(seconds => this.animate(seconds / speedOf(this.el)));

  componentWillLoad() {
    this.initial = this.value;
  }

  componentDidRender() {
    this.internals.setFormValue(String(this.shown));
    if (!this.typing) this.input!.value = format(this.shown);
    this.draw();
  }

  connectedCallback() {
    if (this.area) this.loop.start(); // it was moved in the page, maybe halfway through
  }

  disconnectedCallback() {
    this.stop();
    this.loop.stop();
  }

  formResetCallback() {
    this.value = this.initial;
  }

  formDisabledCallback(disabled: boolean) {
    this.blocked = disabled;
  }

  private get shown(): number {
    return snap(Number(this.value), this.min, this.max, 0);
  }

  private draw() {
    const value = this.shown;
    if (value === this.drawn) return;
    const jump = this.drawn === undefined || this.instant || prefersLessMotion();
    const up = value > (this.drawn ?? value);
    this.drawn = value;
    this.instant = false;
    const places = placesOf(value);
    while (this.columns.length < places.length) this.addColumn();
    this.columns.forEach((column, place) => {
      const shift = roll(column, places[place] ?? '', up);
      column.spring.value += shift;
      column.spring.target = column.at;
      const behind = column.at - column.spring.value;
      if (Math.abs(behind) > MAX_LAG) column.spring.value = column.at - Math.sign(behind) * MAX_LAG;
      if (jump) column.spring.jump(column.at);
      this.paint(column);
    });
    if (jump) this.settle();
    else this.loop.start();
  }

  private addColumn() {
    const el = document.createElement('span');
    const strip = document.createElement('span');
    el.append(strip);
    this.digits!.append(el); // the row runs right to left, so this lands in front
    const items = [''];
    this.columns.push({ el, strip, items, at: 0, spring: new Spring(0, 0, 500, 42) });
  }

  private paint({ strip, items, spring }: Column) {
    while (strip.childElementCount > items.length) strip.lastElementChild!.remove();
    while (strip.childElementCount < items.length) strip.append(document.createElement('span'));
    items.forEach((char, i) => (strip.children[i].textContent = char));
    strip.style.translate = `0 ${-spring.value * CELL}em`;
  }

  /** Throws away what has rolled out of sight, and the columns a shorter number no longer needs. */
  private settle() {
    for (const column of this.columns) {
      column.items.splice(0, column.items.length, column.items[column.at]);
      column.at = 0;
      column.spring.jump(0);
      this.paint(column);
    }
    while (this.columns.length > 1 && !this.columns[this.columns.length - 1].items[0]) this.columns.pop()!.el.remove();
  }

  private animate(seconds: number): boolean {
    let rolling = false;
    for (const column of this.columns) {
      if (column.spring.step(seconds)) rolling = true;
      this.paint(column);
    }
    const nudging = this.nudge.step(seconds);
    this.area!.style.translate = `${this.nudge.value}px 0`;
    if (!rolling) this.settle();
    return rolling || nudging;
  }

  private resist(direction: number) {
    tick();
    if (prefersLessMotion()) return;
    this.nudge.velocity = direction * 160;
    this.loop.start();
  }

  /** A change made by the person. Returns false when the number could not move that way. */
  private change(next: number, instant = false): boolean {
    const value = snap(next, this.min, this.max, this.step);
    const from = this.shown;
    if (value === from || (value - from) * (next - from) < 0) {
      this.resist(Math.sign(next - from));
      return false;
    }
    this.instant = instant;
    this.value = value;
    this.internals.setFormValue(String(value)); // before the event, whose listeners may read the form
    this.tacChange.emit(value);
    return true;
  }

  private onHold(event: PointerEvent, direction: number) {
    this.stop();
    this.repeated = false;
    if (event.button !== 0 || this.disabled || this.blocked) return;
    const speed = speedOf(this.el);
    let gap = FIRST_REPEAT;
    const repeat = () => {
      this.repeated = true;
      if (!this.change(this.shown + direction * this.step)) return;
      tick();
      this.timer = window.setTimeout(repeat, gap * speed);
      gap = Math.max(FASTEST_REPEAT, gap * 0.82);
    };
    this.timer = window.setTimeout(repeat, HOLD_DELAY * speed);
  }

  private stop() {
    clearTimeout(this.timer);
  }

  /** A finger stays captured by the button, so sliding off it has to be noticed by hand. */
  private onSlide(event: PointerEvent) {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    const { clientX: x, clientY: y } = event;
    if (x < box.left || x > box.right || y < box.top || y > box.bottom) this.stop();
  }

  private onPress(event: MouseEvent, direction: number) {
    const keyboard = event.detail === 0;
    const counted = this.repeated && !keyboard; // while it was held
    if (!counted && this.change(this.shown + direction * this.step, keyboard)) tick();
    this.status!.textContent = withUnit(this.shown, this.unit); // the focus is on the button, so nothing else says the number
  }

  private onKeyDown(event: KeyboardEvent) {
    const { key } = event;
    if (key === 'Enter') return this.commit();
    const to: Record<string, number> = {
      ArrowUp: this.shown + this.step,
      ArrowDown: this.shown - this.step,
      PageUp: Math.min(this.max, this.shown + this.step * PAGE),
      PageDown: Math.max(this.min, this.shown - this.step * PAGE),
      Home: this.min,
      End: this.max,
    };
    if (!(key in to)) return;
    event.preventDefault();
    this.endTyping();
    if (to[key] !== this.shown) this.change(to[key], true);
    else this.resist(key === 'ArrowUp' || key === 'PageUp' || key === 'End' ? 1 : -1);
    this.input!.value = format(this.shown);
    this.input!.select();
  }

  private commit() {
    if (!this.typing) return;
    const typed = parse(this.input!.value);
    this.endTyping();
    if (Number.isFinite(typed) && typed !== this.shown) this.change(typed, true);
    this.input!.value = format(this.shown);
  }

  private endTyping() {
    this.typing = false;
    this.area!.removeAttribute('data-typing');
  }

  private renderButton(direction: -1 | 1) {
    const atLimit = direction < 0 ? this.shown <= this.min : this.shown >= this.max;
    return (
      <button
        type="button"
        class="hit"
        aria-label={`${direction < 0 ? 'Kurangi' : 'Tambah'} ${this.label}`.trim()}
        aria-disabled={atLimit ? 'true' : undefined}
        disabled={this.disabled || this.blocked}
        onPointerDown={e => this.onHold(e, direction)}
        onPointerMove={e => this.onSlide(e)}
        onPointerUp={() => this.stop()}
        onPointerLeave={() => this.stop()}
        onPointerCancel={() => this.stop()}
        onBlur={() => this.stop()}
        onContextMenu={e => e.preventDefault()}
        onClick={e => this.onPress(e, direction)}
      >
        <tac-icon name={direction < 0 ? 'minus' : 'plus'} />
      </button>
    );
  }

  render() {
    return (
      <Host>
        <label class="label" htmlFor="number">
          {this.label}
        </label>
        <div class="box">
          {this.renderButton(-1)}
          <div class="area" ref={el => (this.area = el)}>
            <span class="digits" aria-hidden="true" ref={el => (this.digits = el)} />
            {this.unit && (
              <span class="unit" aria-hidden="true">
                {this.unit}
              </span>
            )}
            <input
              id="number"
              role="spinbutton"
              // The number pad of an iPhone has no minus sign, and only the decimal one has a comma.
              inputMode={this.min < 0 ? 'text' : Number.isInteger(this.step) ? 'numeric' : 'decimal'}
              autocomplete="off"
              disabled={this.disabled || this.blocked}
              aria-valuenow={String(this.shown)}
              aria-valuemin={String(this.min)}
              aria-valuemax={String(this.max)}
              aria-valuetext={withUnit(this.shown, this.unit)}
              ref={el => (this.input = el)}
              onFocus={() => this.input!.select()}
              onInput={() => {
                this.typing = true;
                this.area!.setAttribute('data-typing', '');
              }}
              onKeyDown={e => this.onKeyDown(e)}
              onBlur={() => this.commit()}
            />
          </div>
          {this.renderButton(1)}
        </div>
        <span class="sr-only" role="status" ref={el => (this.status = el)} />
      </Host>
    );
  }
}
