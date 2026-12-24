import { AttachInternals, Component, Element, Event, type EventEmitter, h, Host, Prop, State } from '@stencil/core';
import { prefersLessMotion, speedOf, tick } from '../../utils/motion';
import { frameLoop, Spring } from '../../utils/spring';

// Dash and check have the same three points, so one can bend into the other.
const DASH = [6, 12, 12, 12, 18, 12];
const CHECK = [5.5, 12.5, 10, 17, 18.5, 7.5];

@Component({ tag: 'tac-checkbox', styleUrls: ['../tac-slider/field.css', 'tac-checkbox.css'], shadow: { delegatesFocus: true }, formAssociated: true })
export class TacCheckbox {
  @Element() el!: HTMLElement;

  /** Teks di sebelah kotak. */
  @Prop() label = '';

  /** Sudah dicentang. */
  @Prop({ mutable: true, reflect: true }) checked = false;

  /** Cuma sebagian yang dicentang. Tampil sebagai garis. */
  @Prop({ mutable: true, reflect: true }) indeterminate = false;

  /** Nama field saat dikirim lewat form. */
  @Prop({ reflect: true }) name?: string;

  /** Nilai yang dikirim form saat dicentang. */
  @Prop() value = 'on';

  /** Checkbox tidak bisa dipakai. */
  @Prop({ reflect: true }) disabled = false;

  /** Dikirim saat user mencentang atau menghapus centang. Isinya `true` kalau dicentang. */
  @Event() tacChange!: EventEmitter<boolean>;

  @AttachInternals() internals!: ElementInternals;

  @State() private blocked = false; // by a <fieldset disabled> around it

  private initial = { checked: false, indeterminate: false };
  private input?: HTMLInputElement;
  private mark?: SVGPathElement;
  private instant = true; // nothing draws itself on the first render
  // Critically damped: a stroke that overshoots looks like a mistake.
  private readonly drawn = new Spring(0, 0, 500, 45);
  private readonly bend = new Spring(1, 1, 500, 45);
  private readonly loop = frameLoop(seconds => {
    const step = seconds / speedOf(this.el);
    const drawing = this.drawn.step(step);
    const bending = this.bend.step(step);
    this.paint();
    return drawing || bending;
  });

  componentWillLoad() {
    this.initial = { checked: this.checked, indeterminate: this.indeterminate };
  }

  componentDidRender() {
    this.input!.checked = this.checked;
    this.input!.indeterminate = this.indeterminate;
    this.submitValue();
    this.draw();
  }

  connectedCallback() {
    if (this.mark) this.loop.start(); // it was moved in the page, maybe halfway through
  }

  disconnectedCallback() {
    this.loop.stop();
  }

  formResetCallback() {
    Object.assign(this, this.initial);
  }

  formDisabledCallback(disabled: boolean) {
    this.blocked = disabled;
  }

  private submitValue() {
    this.internals.setFormValue(this.checked ? this.value : null);
  }

  private draw() {
    const on = this.checked || this.indeterminate;
    const shape = this.indeterminate ? 0 : 1;
    const jump = this.instant || prefersLessMotion();
    this.instant = false;
    this.drawn.target = on ? 1 : 0;
    // An empty box takes its new shape at once. When unchecking, the old shape retracts as it is.
    if (on && this.drawn.value < 0.05) this.bend.jump(shape);
    else if (on) this.bend.target = shape;
    if (!jump) return this.loop.start();
    this.drawn.jump(this.drawn.target);
    this.bend.jump(this.bend.target);
    this.loop.stop();
    this.paint();
  }

  private paint() {
    const p = DASH.map((from, i) => from + (CHECK[i] - from) * this.bend.value);
    const mark = this.mark!;
    mark.setAttribute('d', `M${p[0]} ${p[1]}L${p[2]} ${p[3]}L${p[4]} ${p[5]}`);
    mark.style.strokeDashoffset = String(1 - this.drawn.value);
    // A round cap would leave a dot behind on an empty stroke.
    mark.style.opacity = this.drawn.value > 0.02 ? '1' : '0';
  }

  private onChange() {
    // From "some" a tap means "all", whatever the box held underneath.
    this.checked = this.indeterminate || this.input!.checked;
    this.indeterminate = false;
    this.submitValue();
    tick();
    this.tacChange.emit(this.checked);
  }

  render() {
    return (
      <Host>
        <label class="hit">
          <input
            type="checkbox"
            disabled={this.disabled || this.blocked}
            ref={el => (this.input = el)}
            // The keyboard is instant.
            onKeyDown={e => (this.instant = e.key === ' ')}
            onChange={() => this.onChange()}
          />
          <span class={{ box: true, on: this.checked || this.indeterminate }} aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path ref={el => (this.mark = el as SVGPathElement)} pathLength="1" />
            </svg>
          </span>
          <span class="text">{this.label}</span>
        </label>
      </Host>
    );
  }
}
