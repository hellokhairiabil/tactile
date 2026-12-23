import { Component, h, Host, Prop, State } from '@stencil/core';
import { landsOn, OptimisticSwitch } from './toggle-logic';

const TRAVEL = 20; // px the knob can move, matches the CSS
const DRAG_SLOP = 4;
const VELOCITY_WINDOW_MS = 100;

@Component({ tag: 'pamer-toggle', styleUrl: 'pamer-toggle.css', shadow: true })
export class PamerToggle {
  @Prop() label!: string;
  @Prop() checked = false;
  /** Persists the value. Reject to make the switch go back. */
  @Prop() save: (value: boolean) => Promise<void> = () => Promise.resolve();

  @State() private version = 0;

  private model!: OptimisticSwitch;
  private drag?: { pointerId: number; startX: number; lastX: number; lastTime: number; velocity: number; moved: boolean };
  private dragged = false;

  componentWillLoad() {
    this.model = new OptimisticSwitch(this.checked, value => this.save(value), () => this.version++);
  }

  private onPointerDown(event: PointerEvent) {
    this.dragged = false;
    if (this.drag || event.button !== 0) return;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    const { pointerId, clientX, timeStamp } = event;
    this.drag = { pointerId, startX: clientX, lastX: clientX, lastTime: timeStamp, velocity: 0, moved: false };
  }

  private onPointerMove(event: PointerEvent) {
    const drag = this.drag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    drag.moved ||= Math.abs(dx) > DRAG_SLOP;
    if (!drag.moved) return;
    const elapsed = event.timeStamp - drag.lastTime;
    if (elapsed > 0) drag.velocity = (event.clientX - drag.lastX) / elapsed;
    drag.lastX = event.clientX;
    drag.lastTime = event.timeStamp;
    const button = event.currentTarget as HTMLElement;
    const x = Math.min(TRAVEL, Math.max(0, (this.model.value ? TRAVEL : 0) + dx));
    button.setAttribute('data-dragging', '');
    button.style.setProperty('--x', `${x}px`);
  }

  private onPointerEnd(event: PointerEvent) {
    const drag = this.drag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    this.drag = undefined;
    const button = event.currentTarget as HTMLElement;
    button.removeAttribute('data-dragging');
    button.style.removeProperty('--x');
    if (!drag.moved) return; // a tap, handled by click
    this.dragged = true; // swallow the click that follows a drag
    if (event.type !== 'pointerup') return;
    const velocity = event.timeStamp - drag.lastTime > VELOCITY_WINDOW_MS ? 0 : drag.velocity;
    const next = landsOn(this.model.value, event.clientX - drag.startX, velocity, TRAVEL);
    if (next !== this.model.value) this.model.set(next);
  }

  private onClick(event: MouseEvent) {
    // detail 0 is the keyboard, which never follows a drag
    if (this.dragged && event.detail !== 0) return;
    this.model.set(!this.model.value);
  }

  render() {
    const { value, pending, failed } = this.model;
    return (
      <Host>
        <button
          type="button"
          role="switch"
          aria-checked={value ? 'true' : 'false'}
          aria-busy={pending ? 'true' : 'false'}
          onClick={e => this.onClick(e)}
          onPointerDown={e => this.onPointerDown(e)}
          onPointerMove={e => this.onPointerMove(e)}
          onPointerUp={e => this.onPointerEnd(e)}
          onPointerCancel={e => this.onPointerEnd(e)}
        >
          <span class="label">{this.label}</span>
          <span class="track" aria-hidden="true">
            <span class="knob" />
          </span>
        </button>
        <p role="status">{failed ? 'Gagal menyimpan. Dikembalikan ke semula.' : pending ? 'Menyimpan…' : ''}</p>
      </Host>
    );
  }
}
