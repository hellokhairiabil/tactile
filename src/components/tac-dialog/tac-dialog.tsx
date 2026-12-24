import { Component, Element, Event, type EventEmitter, h, Method, Prop, Watch } from '@stencil/core';
import { prefersLessMotion, speedOf } from '../../utils/motion';
import { followPointer } from '../../utils/pointer';
import { frameLoop, Spring } from '../../utils/spring';
import { resist, shouldDismiss } from './dialog-logic';

const THROWN = 0.5; // px per ms, fast enough to earn a little bounce

let locks = 0;

function lockPage(lock: boolean) {
  locks += lock ? 1 : -1;
  if (locks > (lock ? 1 : 0)) return;
  const root = document.documentElement;
  // Keeps the scrollbar's room, so nothing behind shifts sideways.
  if (lock && innerWidth > root.clientWidth) root.style.scrollbarGutter = 'stable';
  root.style.overflow = lock ? 'hidden' : '';
  if (!lock) root.style.scrollbarGutter = '';
}

const focused = (): Element | null => {
  let el = document.activeElement;
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
  return el;
};

/**
 * @slot - Isi dialog.
 * @slot actions - Tombol-tombol aksinya.
 */
@Component({ tag: 'tac-dialog', styleUrl: 'tac-dialog.css', shadow: true })
export class TacDialog {
  @Element() el!: HTMLElement;

  /** Judul dialog. */
  @Prop() heading = '';

  /** Dialog sedang terbuka. */
  @Prop({ mutable: true, reflect: true }) open = false;

  /** Dikirim setiap dialog ditutup, dengan cara apa pun. */
  @Event() tacClose!: EventEmitter<void>;

  private dialog!: HTMLDialogElement;
  private panel!: HTMLElement;
  private scrim!: HTMLElement;
  private locked = false;
  private dragging = false;
  private pressedScrim = false;
  private spring?: Spring;
  private height = 0;
  private loop = frameLoop(seconds => this.settle(seconds));

  componentDidLoad() {
    this.sync();
  }

  connectedCallback() {
    if (this.dialog) this.sync();
  }

  disconnectedCallback() {
    this.loop.stop();
    if (this.locked) lockPage((this.locked = false));
    this.dialog?.close(); // the browser no longer treats it as modal, so an open one has to be opened again
  }

  /** Membuka dialog. */
  @Method()
  async show() {
    this.open = true;
  }

  /** Menutup dialog. */
  @Method()
  async close() {
    this.open = false;
  }

  @Watch('open')
  sync() {
    const { dialog } = this;
    if (!dialog || this.open === (dialog.open && !dialog.inert)) return;
    if (this.open) {
      // A keyboard open is instant. A pointer open moves.
      dialog.toggleAttribute('data-instant', !!focused()?.matches(':focus-visible'));
      this.stopSpring();
      dialog.inert = false;
      dialog.showModal();
      lockPage((this.locked = true));
    } else {
      dialog.inert = true; // also keeps it out of reach while it leaves
      dialog.close();
      if (this.locked) lockPage((this.locked = false));
      this.tacClose.emit();
    }
  }

  /** A short text is read out on opening, because the focus goes past it to the buttons. Anything longer would be a lecture. */
  private get brief(): boolean {
    return Array.from(this.el.children).every(({ slot, localName }) => slot || localName === 'p');
  }

  private closeNow() {
    this.dialog.setAttribute('data-instant', '');
    this.open = false;
  }

  private closeMoving() {
    this.dialog.removeAttribute('data-instant');
    this.open = false;
  }

  private onKey(event: KeyboardEvent) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    this.closeNow();
  }

  private draw(y: number) {
    this.panel.style.translate = `0 ${y}px`;
    this.scrim.style.opacity = `${1 - Math.min(1, Math.max(0, y / this.height))}`;
  }

  private stopSpring() {
    this.loop.stop();
    this.spring = undefined;
    this.release();
  }

  /** Hands the sheet back to CSS, which carries on from wherever it is. */
  private release() {
    for (const el of [this.panel, this.scrim]) el.style.transition = el.style.translate = el.style.opacity = '';
  }

  private settle(seconds: number): boolean {
    const spring = this.spring;
    if (!spring) return false;
    const moving = spring.step(seconds / speedOf(this.el));
    this.draw(spring.value);
    // A closing sheet keeps its last frame. Opening it again releases it.
    if (!moving && this.open) this.release();
    return moving;
  }

  private onDrag(event: PointerEvent) {
    const sheet = matchMedia('(max-width: 40em)').matches;
    if (!sheet || this.dragging || event.button !== 0 || !event.isPrimary) return;
    this.dragging = true;
    // Catch it where it is, even halfway through coming in.
    const start = parseFloat(getComputedStyle(this.panel).translate.split(' ')[1] ?? '0') || 0;
    const from = this.spring?.value ?? (getComputedStyle(this.panel).translate.includes('%') ? (start / 100) * this.panel.offsetHeight : start);
    this.loop.stop();
    this.spring = undefined;
    this.height = this.panel.offsetHeight;
    this.panel.style.transition = this.scrim.style.transition = 'none';
    this.draw(from);
    let y = from;
    followPointer(event, {
      move: (_dx, dy) => {
        y = from + dy < 0 ? -resist(-(from + dy)) : from + dy;
        this.draw(y);
      },
      end: ({ vy, cancelled }) => {
        this.dragging = false;
        if (!this.open) return this.release();
        const gone = !cancelled && shouldDismiss(y, vy, this.height);
        if (gone) this.closeMoving();
        if (prefersLessMotion()) return this.release();
        this.spring = new Spring(y, gone ? this.height : 0, 320, !gone && Math.abs(vy) >= THROWN ? 28 : 36);
        this.spring.velocity = vy * 1000;
        this.loop.start();
      },
    });
  }

  render() {
    return (
      <dialog
        ref={el => (this.dialog = el!)}
        aria-labelledby="heading"
        aria-describedby={this.brief ? 'body' : undefined}
        onKeyDown={e => this.onKey(e)}
        onCancel={e => {
          e.preventDefault();
          this.closeNow();
        }}
        // The browser may close it on its own, on a second Escape for one.
        onClose={() => !this.dialog.open && (this.open = false)}
      >
        <div
          class="scrim"
          ref={el => (this.scrim = el!)}
          onPointerDown={() => (this.pressedScrim = true)}
          onClick={() => this.pressedScrim && this.closeMoving()}
        />
        <div class="panel" ref={el => (this.panel = el!)} onPointerDown={() => (this.pressedScrim = false)}>
          <div class="handle" onPointerDown={e => this.onDrag(e)}>
            <span class="grip" aria-hidden="true" />
            <h2 id="heading">{this.heading}</h2>
          </div>
          <div class="body" id="body">
            <slot />
          </div>
          <div class="actions" hidden={!this.el.querySelector(':scope > [slot=actions]')}>
            <slot name="actions" />
          </div>
        </div>
      </dialog>
    );
  }
}
