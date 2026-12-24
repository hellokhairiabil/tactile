import { Component, Element, Event, type EventEmitter, h, Host, Method, Prop, State } from '@stencil/core';
import { prefersLessMotion, speedOf } from '../../utils/motion';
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
// CSS lengths, so the stack follows the text size without measuring anything.
const FANNED_STEP = '(var(--toast-height) + 8px)'; // one toast plus the gap
const STACKED_STEP = '10px'; // how much of each older toast shows
const TAP_SLOP = 8;
const VELOCITY_WINDOW_MS = 100; // a finger that rests this long before lifting is not a flick
const HINT_SHIFT = 32;
const HINT_MS = 700;

// A tap or click also focuses a toast; only keyboard focus should hold the timer.
const isKeyboardFocus = (element: Element | null) => !!element?.matches(':focus-visible');

@Component({ tag: 'tac-toaster', styleUrl: 'tac-toaster.css', shadow: true })
export class TacToaster {
  @Element() el!: HTMLElement;

  /**
   * Berapa lama toast tampil kalau tidak disentuh, dalam ms. Selama petunjuk swipe masih muncul, waktunya ditambah `hint-after`.
   * @min 1000
   * @max 10000
   * @step 500
   */
  @Prop() duration = 4000;

  /**
   * Jeda sebelum toast bergeser sedikit sebagai petunjuk swipe, dalam ms. Tidak muncul lagi setelah user pernah swipe. Isi 0 untuk mematikannya.
   * @min 0
   * @max 6000
   * @step 500
   */
  @Prop() hintAfter = 3000;

  /** Dikirim saat toast terakhir ditutup lewat keyboard. Fokus kembali ke elemen sebelumnya, kecuali kamu pindahkan di sini. */
  @Event() tacEmpty!: EventEmitter<void>;

  @State() toasts: Toast[] = [];

  private nextId = 1;
  private timers = new Map<number, PausableTimer>();
  @State() hovering = false;
  @State() focused = false;
  @State() pinned = false; // fanned out by a tap, for screens without hover
  @State() leaving = new Set<number>();
  private drag?: Drag;
  private swiped = false;
  private hint?: Animation;
  private cameFrom?: HTMLElement; // had the focus before it came to a toast

  connectedCallback() {
    document.addEventListener('visibilitychange', this.syncTimers);
    document.addEventListener('pointerdown', this.onOutsidePointerDown);
  }

  disconnectedCallback() {
    document.removeEventListener('visibilitychange', this.syncTimers);
    document.removeEventListener('pointerdown', this.onOutsidePointerDown);
    this.timers.forEach(timer => timer.stop());
    this.timers.clear();
  }

  componentDidRender() {
    // A removed toast never sends pointerleave or focusout, so re-check after each render.
    const list = this.el.shadowRoot!.querySelector('ol')!;
    this.hovering = this.hovering && list.matches(':hover');
    this.focused = isKeyboardFocus(this.el.shadowRoot!.activeElement);
    // Only a stack can be held open: a lone toast keeps counting down after a tap.
    if (this.toasts.filter(toast => !this.leaving.has(toast.id)).length < 2) this.pinned = false;
    this.syncTimers();
  }

  // Until the visitor has swiped once, a new toast waits a while, peeks, then gets its full time.
  private startTimer(id: number) {
    const close = () => this.dismiss(id);
    const canHint = !this.swiped && this.hintAfter > 0 && !prefersLessMotion();
    if (!canHint) return this.arm(id, this.duration, close);
    this.arm(id, this.hintAfter, () => {
      // Covered by a newer toast: nothing to show, so just finish its normal time.
      if (this.swiped || this.toasts[0].id !== id) return this.arm(id, Math.max(0, this.duration - this.hintAfter), close);
      this.peek(this.toastEl(id)!);
      this.arm(id, this.duration, close);
    });
  }

  private arm(id: number, ms: number, onDone: () => void) {
    this.timers.set(id, new PausableTimer(ms, onDone));
    this.syncTimers();
  }

  // Suggests that a toast can be moved sideways.
  private peek(item: HTMLElement) {
    this.hint = item.animate(
      [{ translate: '0 0' }, { translate: `${HINT_SHIFT}px 0` }, { translate: '0 0' }],
      { id: 'hint', duration: HINT_MS * speedOf(this.el), easing: 'ease-in-out' },
    );
  }

  // Hands a peeking toast back to CSS exactly where it is, so the next movement starts there.
  private stopHint(item: HTMLElement) {
    const effect = this.hint?.effect as KeyframeEffect | null | undefined;
    if (effect?.target !== item || this.hint!.playState === 'finished') return;
    const offset = parseFloat(getComputedStyle(item).translate) || 0;
    item.setAttribute('data-dragging', ''); // holds that position without a transition
    item.style.setProperty('--drag', `${offset}px`);
    this.hint!.cancel();
    item.getBoundingClientRect(); // apply now, before the next change
    item.removeAttribute('data-dragging');
  }

  /** Menampilkan toast baru. */
  @Method()
  async show(message: string): Promise<number> {
    const id = this.nextId++;
    this.raise();
    this.startTimer(id);
    const next = [{ id, message }, ...this.toasts];
    this.toasts = next;
    this.syncTimers();
    const overflow = next.filter(toast => !this.leaving.has(toast.id)).slice(MAX_VISIBLE);
    // Direction 0: fade at the back of the stack instead of sliding sideways.
    overflow.forEach(toast => this.dismiss(toast.id, 0));
    return id;
  }

  // The top layer sits above everything, whatever z-index or overflow the page around it uses.
  private raise() {
    if (!this.el.showPopover || this.focused) return; // hiding it would steal the focus
    if (this.el.matches(':popover-open')) this.el.hidePopover();
    this.el.showPopover();
  }

  private forget(id: number) {
    this.timers.get(id)?.stop();
    this.timers.delete(id);
    if (this.drag?.id === id) this.drag = undefined;
  }

  private syncTimers = () => {
    const paused = this.expanded || !!this.drag || document.hidden;
    this.timers.forEach(timer => (paused ? timer.pause() : timer.resume()));
  };

  private get expanded() {
    return this.hovering || this.focused || this.pinned;
  }

  private onOutsidePointerDown = (event: PointerEvent) => {
    if (!this.pinned || event.composedPath().includes(this.el)) return;
    this.pinned = false;
    this.syncTimers();
  };

  private toastEl(id: number) {
    return this.el.shadowRoot!.querySelector<HTMLElement>(`[data-id="${id}"]`);
  }

  private async dismiss(id: number, direction = 1) {
    const item = this.toastEl(id);
    if (!item || item.hasAttribute('data-leaving')) return;
    this.timers.get(id)?.stop();
    this.stopHint(item);
    item.style.setProperty('--exit', `${direction}`);
    item.setAttribute('data-leaving', '');
    this.leaving = new Set(this.leaving).add(id); // lets the others close the gap right away
    // Wait for whatever transition actually runs, including slow motion.
    await Promise.allSettled(item.getAnimations().map(animation => animation.finished));
    this.forget(id);
    this.toasts = this.toasts.filter(toast => toast.id !== id);
    this.leaving = new Set([...this.leaving].filter(other => other !== id));
  }

  private dismissByKeyboard(id: number) {
    const open = this.toasts.filter(toast => !this.leaving.has(toast.id));
    const index = open.findIndex(toast => toast.id === id);
    const neighbour = open[index + 1] ?? open[index - 1];
    if (neighbour) this.toastEl(neighbour.id)?.focus();
    else {
      this.tacEmpty.emit();
      if (this.el.shadowRoot!.activeElement) this.cameFrom?.focus(); // or it would be gone together with the toast
    }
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
    // Pick the toast up where it is, even halfway through the hint.
    const offset = parseFloat(getComputedStyle(el).translate) || 0;
    this.stopHint(el);
    el.setAttribute('data-dragging', '');
    el.style.setProperty('--drag', `${offset}px`);
    const { clientX, timeStamp, pointerId } = event;
    this.drag = { id, pointerId, el, startX: clientX - offset, dx: offset, lastX: clientX, lastTime: timeStamp, velocity: 0 };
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
      this.swiped = true; // no more hints needed
      this.dismiss(drag.id, Math.sign(drag.dx));
    } else {
      drag.el.style.removeProperty('--drag');
      const tapped = event.type === 'pointerup' && Math.abs(drag.dx) < TAP_SLOP;
      if (tapped && event.pointerType !== 'mouse') this.pinned = true;
    }
    this.syncTimers();
  }

  private setHovering(event: PointerEvent, value: boolean) {
    if (event.pointerType !== 'mouse') return; // touch is covered by the drag state
    this.hovering = value;
    this.syncTimers();
  }

  private onFocusIn(event: FocusEvent) {
    const from = event.relatedTarget as HTMLElement | null;
    if (!(event.currentTarget as Element).contains(from)) this.cameFrom = from ?? undefined;
    this.focused = isKeyboardFocus(event.target as Element);
    this.syncTimers();
  }

  private onFocusOut(event: FocusEvent) {
    const list = event.currentTarget as HTMLElement;
    const next = event.relatedTarget as Element | null;
    this.focused = list.contains(next) && isKeyboardFocus(next);
    this.syncTimers();
  }

  render() {
    const open = this.toasts.filter(toast => !this.leaving.has(toast.id));
    const shown = Math.min(open.length, MAX_VISIBLE);
    const step = this.expanded ? FANNED_STEP : STACKED_STEP;
    const height = shown ? `calc(var(--toast-height) + ${shown - 1} * ${step})` : '0px';
    let slot = 0;
    return (
      <Host role="region" aria-label="Notifikasi" popover="manual">
        {/* Always in the DOM, so screen readers notice text added to it. */}
        <div class="sr-only" role="log" aria-live="polite">
          {[...this.toasts].reverse().map(toast => (
            <p key={toast.id}>{toast.message}</p>
          ))}
        </div>
        <ol
          style={{ height }}
          data-expanded={this.expanded ? '' : undefined}
          onPointerEnter={e => this.setHovering(e, true)}
          onPointerLeave={e => this.setHovering(e, false)}
          onFocusin={e => this.onFocusIn(e)}
          onFocusout={e => this.onFocusOut(e)}
        >
          {this.toasts.map((toast, order) => {
            // A leaving toast keeps the slot it had; the ones behind it move up.
            const index = this.leaving.has(toast.id) ? slot : slot++;
            return (
            <li
              key={toast.id}
              style={{
                '--y': `calc(${-index} * ${step})`,
                '--scale': `${this.expanded ? 1 : 1 - index * 0.05}`,
                'z-index': `${this.toasts.length - order}`,
              }}
              data-back={!this.expanded && index > 0 ? '' : undefined}
              data-overflow={index >= MAX_VISIBLE ? '' : undefined}
              data-id={toast.id}
              tabindex="0"
              aria-label={toast.message}
              onKeyDown={e => this.onKeyDown(e, toast.id)}
              onPointerDown={e => this.onPointerDown(e, toast.id)}
              onPointerMove={e => this.onPointerMove(e)}
              onPointerUp={e => this.onPointerEnd(e)}
              onPointerCancel={e => this.onPointerEnd(e)}
            >
              <i class="grip" aria-hidden="true" />
              <span>{toast.message}</span>
              <button
                type="button"
                class="hit"
                aria-label={`Tutup: ${toast.message}`}
                onClick={e => (e.detail === 0 ? this.dismissByKeyboard(toast.id) : this.dismiss(toast.id))}
              >
                ×
              </button>
            </li>
            );
          })}
        </ol>
      </Host>
    );
  }
}
