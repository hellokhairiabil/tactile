import { AttachInternals, Component, Event, type EventEmitter, h, Host, Prop, State, Watch } from '@stencil/core';
import { tick } from '../../utils/motion';
import { followPointer } from '../../utils/pointer';
import { landsOn, OptimisticSwitch } from './toggle-logic';

const TRAVEL = 20; // px the knob can move, matches the CSS
const DRAG_SLOP = 4;

@Component({ tag: 'tac-toggle', styleUrl: 'tac-toggle.css', shadow: { delegatesFocus: true }, formAssociated: true })
export class TacToggle {
  /** Teks di sebelah toggle. */
  @Prop() label = '';

  /** Sedang menyala. */
  @Prop({ mutable: true, reflect: true }) checked = false;

  /** Toggle tidak bisa dipakai. */
  @Prop({ reflect: true }) disabled = false;

  /** Nama field saat dikirim lewat form. */
  @Prop({ reflect: true }) name?: string;

  /** Function untuk menyimpan nilai baru, misalnya ke server. Kalau promise-nya reject, toggle balik sendiri. */
  @Prop() save?: (value: boolean) => Promise<void>;

  /** Dikirim setiap user mengubah posisinya, dan saat toggle balik karena gagal disimpan. */
  @Event() tacChange!: EventEmitter<boolean>;

  @AttachInternals() internals!: ElementInternals;

  @State() private version = 0;
  @State() private blocked = false; // by a <fieldset disabled> around it

  private model!: OptimisticSwitch;
  private initial = false;
  private dragging = false;
  private dragged = false;

  componentWillLoad() {
    this.initial = this.checked;
    this.model = new OptimisticSwitch(this.checked, async value => this.save?.(value), () => this.sync());
    this.internals.setFormValue(this.checked ? 'on' : null);
  }

  @Watch('checked')
  onChecked(value: boolean) {
    if (value !== this.model.value) this.model.reset(value);
  }

  formResetCallback() {
    this.checked = this.initial; // first, so it doesn't count as a change by a person
    this.model.reset(this.initial);
  }

  formDisabledCallback(disabled: boolean) {
    this.blocked = disabled;
  }

  private sync() {
    this.version++; // pending and failed live in the model
    const { value } = this.model;
    this.internals.setFormValue(value ? 'on' : null);
    if (value === this.checked) return; // set from outside, so whoever did it already knows
    this.checked = value;
    this.tacChange.emit(value);
  }

  private set(value: boolean) {
    if (value === this.model.value) return;
    tick();
    this.model.set(value);
  }

  private onPointerDown(event: PointerEvent) {
    this.dragged = false;
    if (this.dragging || this.disabled || this.blocked || event.button !== 0) return;
    this.dragging = true;
    const button = event.currentTarget as HTMLElement;
    let moved = false;
    followPointer(event, {
      move: dx => {
        moved ||= Math.abs(dx) > DRAG_SLOP;
        if (!moved) return;
        const x = Math.min(TRAVEL, Math.max(0, (this.model.value ? TRAVEL : 0) + dx));
        button.setAttribute('data-dragging', '');
        button.style.setProperty('--x', `${x}px`);
      },
      end: ({ dx, vx, cancelled }) => {
        this.dragging = false;
        button.removeAttribute('data-dragging');
        button.style.removeProperty('--x');
        if (!moved) return; // a tap, handled by click
        this.dragged = true; // swallow the click that follows a drag
        if (!cancelled) this.set(landsOn(this.model.value, dx, vx, TRAVEL));
      },
    });
  }

  private onClick(event: MouseEvent) {
    // detail 0 is the keyboard, which never follows a drag
    if (this.dragged && event.detail !== 0) return;
    this.set(!this.model.value);
  }

  render() {
    const { value, pending, failed } = this.model;
    return (
      <Host>
        <button
          type="button"
          role="switch"
          class="hit"
          disabled={this.disabled || this.blocked}
          aria-checked={value ? 'true' : 'false'}
          aria-busy={pending ? 'true' : 'false'}
          onClick={e => this.onClick(e)}
          onPointerDown={e => this.onPointerDown(e)}
        >
          <span class="label">{this.label}</span>
          <span class="track" aria-hidden="true">
            <span class="knob" />
          </span>
        </button>
        <p role="status">{failed ? 'Gagal menyimpan. Dikembalikan ke semula.' : ''}</p>
      </Host>
    );
  }
}
