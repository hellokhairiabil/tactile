import { Component, Element, h, Host, Prop, Watch } from '@stencil/core';
import { speedOf, tick } from '../../utils/motion';
import type { Side } from '../../utils/place';
import { controlOf, dismiss, mount, placeBeside, reveal } from './top-layer';

const WARM_MS = 300;
const LONG_PRESS_MS = 500;
const LINGER_MS = 1500;
const SLOP = 10;

// Shared by all tooltips: once one has been up, its neighbours answer at once.
let visible: TacTooltip | undefined;
let warmUntil = 0;

/**
 * @slot - Elemen pemicunya, misalnya `tac-button`.
 */
@Component({ tag: 'tac-tooltip', styleUrl: 'tac-tooltip.css', shadow: true })
export class TacTooltip {
  @Element() el!: HTMLElement;

  /** Isi tooltip. Cukup beberapa kata. */
  @Prop() text = '';

  /** Sisi yang diutamakan. Pindah sendiri kalau ruangnya kurang. */
  @Prop() side: Side = 'top';

  /**
   * Jeda sebelum muncul saat hover pertama.
   * @min 0
   * @max 1000
   * @step 50
   * @unit ms
   */
  @Prop() delay = 400;

  private tip!: HTMLElement;
  private trigger?: Element;
  private timer = 0;
  private frame = 0;
  private open = false;
  private shownAt?: DOMRect;
  private touch?: { x: number; y: number };
  private longPressed = false;

  disconnectedCallback() {
    this.hide();
  }

  componentDidRender() {
    if (this.open) this.position();
  }

  @Watch('text')
  async describe() {
    if (this.trigger) (await controlOf(this.trigger)).setAttribute('aria-description', this.text);
  }

  private onSlot(event: Event) {
    this.trigger = (event.target as HTMLSlotElement).assignedElements()[0];
    void this.describe();
  }

  private position() {
    if (this.trigger) placeBeside(this.tip, this.trigger, { side: this.side });
  }

  private show(instant: boolean) {
    this.cancel();
    if (!this.trigger || !this.text) return;
    if (visible !== this) visible?.hide(true);
    visible = this;
    this.open = true;
    this.watch();
    mount(this.tip, instant);
    this.position();
    this.shownAt = this.trigger.getBoundingClientRect();
    reveal(this.tip);
  }

  private hide(instant = false) {
    this.cancel();
    this.unwatch();
    if (visible === this) visible = undefined;
    if (!this.open) return;
    this.open = false;
    dismiss(this.tip, instant);
  }

  private cancel() {
    clearTimeout(this.timer);
    cancelAnimationFrame(this.frame);
  }

  private wait(ms: number, then: () => void) {
    this.cancel();
    this.watch();
    this.timer = window.setTimeout(then, ms * speedOf(this.el));
  }

  private watch() {
    document.addEventListener('keydown', this.onKey, true);
    addEventListener('scroll', this.onScroll, { capture: true, passive: true });
  }

  private unwatch() {
    document.removeEventListener('keydown', this.onKey, true);
    removeEventListener('scroll', this.onScroll, true);
  }

  private onKey = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    // A visible tooltip takes this Escape, so a dialog around it stays open.
    if (this.open) {
      event.preventDefault();
      event.stopPropagation();
    }
    this.hide(true);
  };

  private onScroll = () => {
    if (!this.open) return this.hide();
    // Focusing can scroll the trigger into view. Only a scroll after that moves it away.
    const { top, left } = this.trigger!.getBoundingClientRect();
    if (Math.abs(top - this.shownAt!.top) > 1 || Math.abs(left - this.shownAt!.left) > 1) this.hide();
  };

  private onEnter(event: PointerEvent) {
    if (event.pointerType === 'touch') return;
    if (this.open) return this.cancel();
    const warm = !!visible || performance.now() < warmUntil;
    if (warm) this.show(true);
    else this.wait(this.delay, () => this.show(false));
  }

  private onLeave(event: PointerEvent) {
    if (event.pointerType === 'touch') return;
    if (this.open) warmUntil = performance.now() + WARM_MS * speedOf(this.el);
    this.hide();
  }

  private onDown(event: PointerEvent) {
    this.longPressed = false;
    if (event.pointerType !== 'touch') return this.hide();
    this.touch = { x: event.clientX, y: event.clientY };
    this.wait(LONG_PRESS_MS, () => {
      this.longPressed = true;
      tick();
      this.show(false);
    });
  }

  private onMove(event: PointerEvent) {
    if (!this.touch || this.longPressed) return;
    if (Math.hypot(event.clientX - this.touch.x, event.clientY - this.touch.y) > SLOP) this.cancel();
  }

  private onUp(event: PointerEvent) {
    if (event.pointerType !== 'touch') return;
    this.touch = undefined;
    if (this.longPressed) this.wait(LINGER_MS, () => this.hide());
    else this.cancel();
  }

  /** A long press was a question about the button, not a press of it. */
  private onClick(event: MouseEvent) {
    if (!this.longPressed || event.detail === 0) return;
    this.longPressed = false;
    event.preventDefault();
    event.stopPropagation();
  }

  private onFocus(event: FocusEvent) {
    const target = event.composedPath()[0] as Element;
    if (!target.matches(':focus-visible')) return;
    this.cancel();
    this.frame = requestAnimationFrame(() => this.show(true));
  }

  render() {
    return (
      <Host
        onPointerEnter={(e: PointerEvent) => this.onEnter(e)}
        onPointerLeave={(e: PointerEvent) => this.onLeave(e)}
        onPointerDown={(e: PointerEvent) => this.onDown(e)}
        onPointerMove={(e: PointerEvent) => this.onMove(e)}
        onPointerUp={(e: PointerEvent) => this.onUp(e)}
        onPointerCancel={(e: PointerEvent) => this.onUp(e)}
        onClickCapture={(e: MouseEvent) => this.onClick(e)}
        onContextMenu={(e: Event) => this.touch && e.preventDefault()}
        onFocusin={(e: FocusEvent) => this.onFocus(e)}
        onFocusout={() => this.hide(true)}
      >
        <slot onSlotchange={e => this.onSlot(e)} />
        <div class="tip" popover="manual" role="tooltip" ref={el => (this.tip = el!)}>
          {this.text}
          <span class="arrow" aria-hidden="true" />
        </div>
      </Host>
    );
  }
}
