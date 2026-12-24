import { AttachInternals, Component, Element, Event, type EventEmitter, h, Host, Prop, State } from '@stencil/core';
import { prefersLessMotion, speedOf, tick } from '../../utils/motion';
import { followPointer } from '../../utils/pointer';
import { frameLoop, Spring } from '../../utils/spring';
import { detentsOf, fractionOf, snap, withUnit } from './slider-logic';

const MAX_TILT = 12; // degrees
const TILT_PER_SPEED = 0.025; // degrees per px per second
const DRAG_SLOP = 4; // px

@Component({ tag: 'tac-slider', styleUrls: ['../../styles/field.css', 'tac-slider.css'], shadow: { delegatesFocus: true }, formAssociated: true })
export class TacSlider {
  @Element() el!: HTMLElement;

  /** Teks di atas slider. */
  @Prop() label = '';

  /** Nilai paling kecil. */
  @Prop() min = 0;

  /** Nilai paling besar. */
  @Prop() max = 100;

  /** Jarak antar nilai. Kalau cuma ada 12 langkah atau kurang, muncul titik di setiap langkah. */
  @Prop() step = 1;

  /**
   * Nilai sekarang.
   * @min 0
   * @max 100
   */
  @Prop({ mutable: true, reflect: true }) value = 50;

  /** Satuan di belakang angka, misalnya `%` atau `detik`. */
  @Prop() unit = '';

  /** Nama field saat dikirim lewat form. */
  @Prop({ reflect: true }) name?: string;

  /** Slider tidak bisa dipakai. */
  @Prop({ reflect: true }) disabled = false;

  /** Dikirim setiap user mengubah nilainya, juga selagi masih digeser. */
  @Event() tacChange!: EventEmitter<number>;

  @AttachInternals() internals!: ElementInternals;

  @State() private blocked = false; // by a <fieldset disabled> around it

  private initial = 0;
  private input?: HTMLInputElement;
  private control?: HTMLElement;
  private bubble?: HTMLElement;
  private held = false;
  private lastX = 0;
  private readonly tilt = new Spring(0, 0, 260, 14);
  private readonly loop = frameLoop(seconds => this.sway(seconds));

  componentWillLoad() {
    this.initial = this.value;
  }

  componentDidRender() {
    // Set after min, max and step, or the browser would clamp it against the old ones.
    const shown = String(this.shown);
    if (this.input && this.input.value !== shown) this.input.value = shown;
    this.internals.setFormValue(shown);
  }

  disconnectedCallback() {
    this.loop.stop();
    this.letGo();
  }

  formResetCallback() {
    this.value = this.initial;
  }

  formDisabledCallback(disabled: boolean) {
    this.blocked = disabled;
  }

  private get shown(): number {
    return snap(Number(this.value), this.min, this.max, this.step);
  }

  /** Where the thumb is heading, in px along the track. */
  private get position(): number {
    return fractionOf(this.shown, this.min, this.max) * (this.control?.clientWidth ?? 0);
  }

  private sway(seconds: number): boolean {
    const x = this.position;
    const speed = (x - this.lastX) / seconds;
    this.lastX = x;
    const clamp = (angle: number) => Math.min(MAX_TILT, Math.max(-MAX_TILT, angle));
    this.tilt.target = this.held ? clamp(-speed * TILT_PER_SPEED) : 0;
    const moving = this.tilt.step(seconds / speedOf(this.el));
    this.bubble?.style.setProperty('rotate', `${clamp(this.tilt.value)}deg`);
    return this.held || moving;
  }

  private onPress(event: PointerEvent) {
    if (event.button !== 0 || this.disabled || this.blocked || this.held) return;
    this.hold();
    if (event.pointerType === 'touch') this.follow(event);
  }

  /**
   * Safari on an iPhone only drags the thumb when the finger lands right on it. Here it may land anywhere on the
   * track, so a finger is followed by hand, to the same values the browser would pick. A tap needs no help.
   */
  private follow(event: PointerEvent) {
    const { left, width } = this.control!.getBoundingClientRect();
    const thumb = this.control!.querySelector<HTMLElement>('.thumb')!.offsetWidth;
    let sliding = false;
    followPointer(event, {
      move: (dx, _dy, { clientX }) => {
        sliding ||= Math.abs(dx) > DRAG_SLOP;
        if (!sliding) return;
        const fraction = (clientX - left - thumb / 2) / (width - thumb);
        this.change(snap(this.min + fraction * (this.max - this.min), this.min, this.max, this.step));
      },
      end() {},
    });
  }

  private hold() {
    this.held = true;
    this.control?.removeAttribute('data-keys');
    this.control?.setAttribute('data-held', '');
    if (prefersLessMotion()) return;
    this.lastX = this.position;
    this.loop.start();
  }

  private letGo() {
    this.held = false;
    this.control?.removeAttribute('data-held');
  }

  private change(value: number) {
    if (value === this.value) return;
    this.value = value;
    this.internals.setFormValue(String(value)); // before the event, whose listeners may read the form
    if (detentsOf(this.min, this.max, this.step)) tick();
    this.tacChange.emit(value);
  }

  render() {
    const { min, max, step, label, unit } = this;
    const text = withUnit(this.shown, unit);
    const fraction = fractionOf(this.shown, min, max);
    const detents = detentsOf(min, max, step);
    return (
      <Host>
        <div class="head">
          <label class="label" htmlFor="range">
            {label}
          </label>
          <output aria-hidden="true">{text}</output>
        </div>
        <div class={{ control: true, detented: detents > 0 }} style={{ '--p': String(fraction) }} ref={el => (this.control = el)}>
          <input
            id="range"
            type="range"
            min={min}
            max={max}
            step={step}
            disabled={this.disabled || this.blocked}
            aria-valuetext={text}
            ref={el => (this.input = el)}
            onInput={() => this.change(Number(this.input!.value))}
            onPointerDown={e => this.onPress(e)}
            onPointerUp={() => this.letGo()}
            onPointerCancel={() => this.letGo()}
            onKeyDown={() => this.control?.setAttribute('data-keys', '')}
            onBlur={() => {
              this.letGo();
              this.control?.removeAttribute('data-keys');
            }}
          />
          <span class="track" aria-hidden="true">
            <span class="fill" />
          </span>
          {Array.from({ length: detents ? detents + 1 : 0 }, (_, i) => (
            <i key={i} class={{ dot: true, passed: i / detents <= fraction }} style={{ '--i': String(i / detents) }} />
          ))}
          <span class="rail" aria-hidden="true">
            <span class="thumb" />
          </span>
          <span class="bubble" aria-hidden="true" ref={el => (this.bubble = el)}>
            {text}
          </span>
        </div>
      </Host>
    );
  }
}
