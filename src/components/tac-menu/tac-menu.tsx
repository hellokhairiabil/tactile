import { Component, Element, Event, type EventEmitter, h, Host, Prop, Watch } from '@stencil/core';
import { speedOf, tick } from '../../utils/motion';
import { followPointer } from '../../utils/pointer';
import { controlOf, dismiss, mount, placeBeside, reveal } from '../tac-tooltip/top-layer';
import { matchTyped } from './menu-logic';

const SLOP = 6;
const FLASH_MS = 160;
const TYPING_PAUSE_MS = 500;

type Item = HTMLTacMenuItemElement;

/**
 * @slot trigger - Tombol untuk membuka menu.
 * @slot - Satu `tac-menu-item` untuk setiap pilihan.
 */
@Component({ tag: 'tac-menu', styleUrl: 'tac-menu.css', shadow: true })
export class TacMenu {
  @Element() el!: HTMLElement;

  /** Nama menu untuk screen reader. */
  @Prop() label = 'Menu';

  /** Sisi yang diutamakan. Pindah sendiri kalau ruangnya kurang. */
  @Prop() side: 'top' | 'bottom' = 'bottom';

  /** Sisi menu yang disejajarkan dengan tombolnya. */
  @Prop() align: 'start' | 'center' | 'end' = 'start';

  /** Dikirim saat user memilih item. Isinya `value` item itu. */
  @Event() tacSelect!: EventEmitter<string>;

  private panel!: HTMLElement;
  private trigger?: Element;
  private control?: HTMLElement;
  private open = false;
  private pointerHandled = false;
  private closing = 0;
  private typed = '';
  private typedTimer = 0;

  disconnectedCallback() {
    this.close(false, true);
    clearTimeout(this.typedTimer);
  }

  @Watch('side')
  @Watch('align')
  onPlacement() {
    // After the render that follows, when the new values are in place.
    requestAnimationFrame(() => this.open && this.position());
  }

  private get items(): Item[] {
    return Array.from(this.el.querySelectorAll<Item>(':scope > tac-menu-item'));
  }

  private async onTriggerSlot(event: globalThis.Event) {
    this.trigger = (event.target as HTMLSlotElement).assignedElements()[0];
    if (!this.trigger) return;
    this.control = await controlOf(this.trigger);
    this.control.setAttribute('aria-haspopup', 'menu');
    this.control.setAttribute('aria-expanded', String(this.open));
  }

  private position() {
    if (this.trigger) placeBeside(this.panel, this.trigger, { side: this.side, align: this.align });
  }

  private show(instant: boolean) {
    this.stopClosing();
    this.items.forEach(item => item.removeAttribute('data-chosen'));
    this.open = true;
    this.control?.setAttribute('aria-expanded', 'true');
    this.panel.inert = false;
    mount(this.panel, instant);
    this.position();
    reveal(this.panel);
    document.addEventListener('pointerdown', this.onOutside, true);
    addEventListener('scroll', this.onViewport, { capture: true, passive: true });
    addEventListener('resize', this.onViewport);
  }

  private stopClosing() {
    clearTimeout(this.closing);
    this.closing = 0;
  }

  private close(returnFocus: boolean, instant = false) {
    this.stopClosing();
    if (!this.open) return;
    this.open = false;
    this.control?.setAttribute('aria-expanded', 'false');
    if (returnFocus) this.control?.focus({ preventScroll: true });
    this.panel.inert = true;
    dismiss(this.panel, instant);
    document.removeEventListener('pointerdown', this.onOutside, true);
    removeEventListener('scroll', this.onViewport, true);
    removeEventListener('resize', this.onViewport);
  }

  private onOutside = (event: PointerEvent) => {
    if (!event.composedPath().includes(this.el)) this.close(false);
  };

  private onViewport = (event: globalThis.Event) => {
    if (event.target === this.panel) return;
    const { top, bottom } = this.trigger!.getBoundingClientRect();
    if (bottom < 0 || top > innerHeight) this.close(false);
    else this.position();
  };

  /** The ring is for the keyboard. A pointer already sees where it is. */
  private focus(item: Item | undefined, keys = false) {
    item?.toggleAttribute('data-keys', keys);
    (item ?? this.panel).focus({ preventScroll: !keys });
  }

  private itemAt(x: number, y: number): Item | undefined {
    const inside = (el: Element) => {
      const box = el.getBoundingClientRect();
      return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
    };
    return inside(this.panel) ? this.items.find(inside) : undefined;
  }

  private choose(item: Item, instant: boolean) {
    if (item.disabled || this.closing) return; // a double click is still one choice
    tick();
    this.tacSelect.emit(item.value ?? item.textContent!.trim());
    if (instant) return this.close(true, true);
    item.removeAttribute('data-chosen');
    void item.offsetWidth; // lets the blink start over
    item.setAttribute('data-chosen', '');
    this.closing = window.setTimeout(() => this.close(true), FLASH_MS * speedOf(this.el));
  }

  /** Opens on press, so the same finger can slide to an item and let go. */
  private onPointerDown(event: PointerEvent) {
    if (event.button !== 0 || !event.isPrimary) return;
    event.preventDefault(); // focus goes to the menu, not the trigger
    this.pointerHandled = true;
    if (this.open) return this.close(true);
    this.show(false);
    this.focus(undefined);

    const { clientX, clientY } = event;
    let slid = false;
    let under: Item | undefined;
    followPointer(event, {
      move: (dx, dy) => {
        slid ||= Math.hypot(dx, dy) > SLOP;
        if (!slid) return;
        const item = this.itemAt(clientX + dx, clientY + dy);
        if (item === under) return;
        under = item;
        if (item && !item.disabled) tick();
        this.focus(item);
      },
      end: ({ dx, dy, cancelled }) => {
        if (!slid || cancelled) return;
        const item = this.itemAt(clientX + dx, clientY + dy);
        if (item) return this.choose(item, false);
        const box = this.trigger!.getBoundingClientRect();
        const backOnTrigger = Math.abs(clientX + dx - (box.left + box.width / 2)) <= box.width / 2 && Math.abs(clientY + dy - (box.top + box.height / 2)) <= box.height / 2;
        if (!backOnTrigger) this.close(true);
      },
    });
  }

  /** Clicks without a press before them come from assistive tech or a script. */
  private onTriggerClick() {
    if (this.pointerHandled) {
      this.pointerHandled = false;
      return;
    }
    if (this.open) return this.close(true, true);
    this.show(true);
    this.focus(this.items[0], true);
  }

  private onTriggerKey(event: KeyboardEvent) {
    this.pointerHandled = false;
    if (!['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    this.show(true);
    this.focus(this.items.at(event.key === 'ArrowUp' ? -1 : 0), true);
  }

  private onMenuKey(event: KeyboardEvent) {
    const items = this.items;
    const at = items.indexOf(event.target as Item);
    const { key } = event;
    if (key === 'Tab') return this.close(true, true); // the browser then moves on from the trigger
    const moves: Record<string, number> = { ArrowDown: at + 1, ArrowUp: at < 0 ? -1 : at - 1, Home: 0, End: -1 };
    if (key === 'Escape') this.close(true, true);
    else if (key === 'Enter' || (key === ' ' && !this.typed)) items[at] && this.choose(items[at], true);
    else if (key in moves) this.focus(items.at(moves[key] % items.length), true);
    else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) this.type(key, items, at);
    else return;
    event.preventDefault();
    event.stopPropagation();
  }

  private type(letter: string, items: Item[], at: number) {
    this.typed += letter;
    clearTimeout(this.typedTimer);
    this.typedTimer = window.setTimeout(() => (this.typed = ''), TYPING_PAUSE_MS);
    const found = matchTyped(items.map(item => item.textContent ?? ''), this.typed, at);
    if (found >= 0) this.focus(items[found], true);
  }

  private itemIn(event: globalThis.Event): Item | undefined {
    return this.items.find(item => event.composedPath().includes(item));
  }

  private onHover(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || !this.open) return;
    const item = this.itemIn(event);
    if (item && (!item.matches(':focus') || item.hasAttribute('data-keys'))) this.focus(item);
  }

  render() {
    return (
      <Host>
        <span class="trigger" onPointerDown={e => this.onPointerDown(e)} onClick={() => this.onTriggerClick()} onKeyDown={e => this.onTriggerKey(e)}>
          <slot name="trigger" onSlotchange={e => this.onTriggerSlot(e)} />
        </span>
        <div
          class="menu"
          popover="manual"
          role="menu"
          tabindex="-1"
          aria-label={this.label}
          ref={el => (this.panel = el!)}
          onKeyDown={e => this.onMenuKey(e)}
          onClick={e => {
            const item = this.itemIn(e);
            if (item && this.open) this.choose(item, false);
          }}
          onPointerMove={e => this.onHover(e)}
          onPointerLeave={e => e.pointerType === 'mouse' && this.open && this.focus(undefined)}
        >
          <slot />
        </div>
      </Host>
    );
  }
}
