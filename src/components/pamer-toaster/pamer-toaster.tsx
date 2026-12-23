import { Component, Element, h, Host, Method, Prop, State } from '@stencil/core';
import { PausableTimer, shouldDismiss } from './toast-logic';

interface Toast {
  id: number;
  message: string;
}

interface Drag {
  id: number;
  pointerId: number;
  el: HTMLElement;
  startX: number;
  dx: number;
  lastX: number;
  lastTime: number;
  velocity: number;
}

const MAX_VISIBLE = 3;
const VELOCITY_WINDOW_MS = 100; // a finger that rests this long before lifting is not a flick

// A tap or click also focuses a toast; only keyboard focus should hold the timer.
const isKeyboardFocus = (element: Element | null) => !!element?.matches(':focus-visible');

@Component({ tag: 'pamer-toaster', styleUrl: 'pamer-toaster.css', shadow: true })
export class PamerToaster {
  @Element() el!: HTMLElement;

  /** How long a toast stays when nobody is touching it, in ms. */
  @Prop() duration = 4000;

  @State() toasts: Toast[] = [];

  private nextId = 1;
  private timers = new Map<number, PausableTimer>();
  private hovering = false;
  private focused = false;
  private drag?: Drag;
  private tops = new Map<string, number>();

  connectedCallback() {
    document.addEventListener('visibilitychange', this.syncTimers);
  }

  disconnectedCallback() {
    document.removeEventListener('visibilitychange', this.syncTimers);
    this.timers.forEach(timer => timer.stop());
    this.timers.clear();
  }

  componentWillRender() {
    this.tops.clear();
    this.items().forEach(item => this.tops.set(item.dataset.id!, item.offsetTop));
  }

  private items() {
    return Array.from(this.el.shadowRoot?.querySelectorAll<HTMLElement>('li') ?? []);
  }

  // Glide the remaining toasts to their new slot instead of letting them jump.
  private glide() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const speed = Number(getComputedStyle(this.el).getPropertyValue('--toast-speed')) || 1;
    this.items().forEach(item => {
      const before = this.tops.get(item.dataset.id!);
      const delta = before === undefined ? 0 : before - item.offsetTop;
      if (!delta) return;
      item.animate([{ transform: `translateY(${delta}px)` }, { transform: 'translateY(0)' }], {
        duration: 320 * speed,
        easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)',
        composite: 'add',
      });
    });
  }

  componentDidRender() {
    this.glide();
    // A removed toast never sends pointerleave or focusout, so re-check after each render.
    const list = this.el.shadowRoot!.querySelector('ol')!;
    this.hovering = this.hovering && list.matches(':hover');
    this.focused = isKeyboardFocus(this.el.shadowRoot!.activeElement);
    this.syncTimers();
  }

  /** Show a new toast. Returns its id. */
  @Method()
  async show(message: string): Promise<number> {
    const id = this.nextId++;
    this.timers.set(id, new PausableTimer(this.duration, () => this.dismiss(id)));
    const next = [{ id, message }, ...this.toasts];
    next.slice(MAX_VISIBLE).forEach(toast => this.forget(toast.id));
    this.toasts = next.slice(0, MAX_VISIBLE);
    this.syncTimers();
    return id;
  }

  private forget(id: number) {
    this.timers.get(id)?.stop();
    this.timers.delete(id);
    if (this.drag?.id === id) this.drag = undefined;
  }

  private syncTimers = () => {
    const paused = this.hovering || this.focused || !!this.drag || document.hidden;
    this.timers.forEach(timer => (paused ? timer.pause() : timer.resume()));
  };

  private toastEl(id: number) {
    return this.el.shadowRoot!.querySelector<HTMLElement>(`[data-id="${id}"]`);
  }

  private async dismiss(id: number, direction = 1) {
    const item = this.toastEl(id);
    if (!item || item.hasAttribute('data-leaving')) return;
    this.timers.get(id)?.stop();
    item.style.setProperty('--exit', `${direction}`);
    item.setAttribute('data-leaving', '');
    // Wait for whatever transition actually runs, including slow motion.
    await Promise.allSettled(item.getAnimations().map(animation => animation.finished));
    this.forget(id);
    this.toasts = this.toasts.filter(toast => toast.id !== id);
  }

  private dismissByKeyboard(id: number) {
    const index = this.toasts.findIndex(toast => toast.id === id);
    const neighbour = this.toasts[index + 1] ?? this.toasts[index - 1];
    if (neighbour) this.toastEl(neighbour.id)?.focus();
    else this.el.dispatchEvent(new CustomEvent('pamerEmpty', { bubbles: true, composed: true }));
    this.dismiss(id);
  }

  private onKeyDown(event: KeyboardEvent, id: number) {
    if (event.key !== 'Escape' && event.key !== 'Delete') return;
    event.preventDefault();
    this.dismissByKeyboard(id);
  }

  private onPointerDown(event: PointerEvent, id: number) {
    const el = event.currentTarget as HTMLElement;
    if (this.drag || event.button !== 0 || el.hasAttribute('data-leaving')) return;
    if ((event.target as Element).closest('button')) return;
    el.setPointerCapture(event.pointerId);
    el.setAttribute('data-dragging', '');
    const { clientX, timeStamp, pointerId } = event;
    this.drag = { id, pointerId, el, startX: clientX, dx: 0, lastX: clientX, lastTime: timeStamp, velocity: 0 };
    this.syncTimers();
  }

  private onPointerMove(event: PointerEvent) {
    const drag = this.drag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const elapsed = event.timeStamp - drag.lastTime;
    if (elapsed > 0) drag.velocity = (event.clientX - drag.lastX) / elapsed;
    drag.lastX = event.clientX;
    drag.lastTime = event.timeStamp;
    drag.dx = event.clientX - drag.startX;
    // Written straight to the DOM: a re-render per finger movement is wasted work.
    drag.el.style.setProperty('--drag', `${drag.dx}px`);
  }

  private onPointerEnd(event: PointerEvent) {
    const drag = this.drag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    this.drag = undefined;
    drag.el.removeAttribute('data-dragging');
    const rested = event.timeStamp - drag.lastTime > VELOCITY_WINDOW_MS;
    const velocity = rested ? 0 : drag.velocity;
    if (event.type === 'pointerup' && shouldDismiss(drag.dx, velocity, drag.el.offsetWidth)) {
      this.dismiss(drag.id, Math.sign(drag.dx));
    } else {
      drag.el.style.removeProperty('--drag');
    }
    this.syncTimers();
  }

  private setHovering(event: PointerEvent, value: boolean) {
    if (event.pointerType !== 'mouse') return; // touch is covered by the drag state
    this.hovering = value;
    this.syncTimers();
  }

  private onFocusOut(event: FocusEvent) {
    const list = event.currentTarget as HTMLElement;
    const next = event.relatedTarget as Element | null;
    this.focused = list.contains(next) && isKeyboardFocus(next);
    this.syncTimers();
  }

  render() {
    return (
      <Host role="region" aria-label="Notifikasi">
        {/* Always in the DOM, so screen readers notice text added to it. */}
        <div class="announcer" role="log" aria-live="polite">
          {[...this.toasts].reverse().map(toast => (
            <p key={toast.id}>{toast.message}</p>
          ))}
        </div>
        <ol
          onPointerEnter={e => this.setHovering(e, true)}
          onPointerLeave={e => this.setHovering(e, false)}
          onFocusin={e => {
            this.focused = isKeyboardFocus(e.target as Element);
            this.syncTimers();
          }}
          onFocusout={e => this.onFocusOut(e)}
        >
          {this.toasts.map(toast => (
            <li
              key={toast.id}
              data-id={toast.id}
              tabindex="0"
              onKeyDown={e => this.onKeyDown(e, toast.id)}
              onPointerDown={e => this.onPointerDown(e, toast.id)}
              onPointerMove={e => this.onPointerMove(e)}
              onPointerUp={e => this.onPointerEnd(e)}
              onPointerCancel={e => this.onPointerEnd(e)}
            >
              <span>{toast.message}</span>
              <button
                type="button"
                aria-label={`Tutup: ${toast.message}`}
                onClick={e => (e.detail === 0 ? this.dismissByKeyboard(toast.id) : this.dismiss(toast.id))}
              >
                ×
              </button>
            </li>
          ))}
        </ol>
      </Host>
    );
  }
}
