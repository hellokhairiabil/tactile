import { Component, Element, h, Listen, Prop } from '@stencil/core';
import { speedOf } from '../../utils/motion';
import { frameLoop } from '../../utils/spring';

const CLOSING_MS = 400; // longer than an item takes to close

/** The nearest element that scrolls around `el`, also from inside a shadow root. */
function scrollerOf(el: HTMLElement): HTMLElement {
  for (let node: HTMLElement | null = el; node; ) {
    if (/auto|scroll/.test(getComputedStyle(node).overflowY)) return node;
    const root = node.getRootNode();
    node = node.assignedSlot ?? node.parentElement ?? (root instanceof ShadowRoot ? (root.host as HTMLElement) : null);
  }
  return document.documentElement;
}

/**
 * @slot - Satu atau lebih `tac-accordion-item`.
 */
@Component({ tag: 'tac-accordion', styleUrl: 'tac-accordion.css', shadow: true })
export class TacAccordion {
  @Element() el!: HTMLElement;

  /** Beberapa item boleh terbuka bersamaan. */
  @Prop() multiple = false;

  private stopHolding?: () => void;

  disconnectedCallback() {
    this.stopHolding?.();
  }

  // Whoever starts scrolling themselves is in charge.
  @Listen('wheel', { target: 'window', passive: true })
  @Listen('touchmove', { target: 'window', passive: true })
  onScrollIntent() {
    this.stopHolding?.();
  }

  @Listen('tacChange')
  onItemChange(event: CustomEvent<boolean>) {
    const opened = event.target as HTMLTacAccordionItemElement;
    if (opened.parentElement !== this.el || this.multiple || !event.detail) return;
    const items = Array.from(this.el.querySelectorAll<HTMLTacAccordionItemElement>(':scope > tac-accordion-item'));
    const closing = items.filter(item => item !== opened && item.open);
    closing.forEach(item => {
      item.toggleAttribute('data-instant', opened.hasAttribute('data-instant'));
      item.open = false;
    });
    if (closing.some(item => items.indexOf(item) < items.indexOf(opened))) this.holdInPlace(opened);
  }

  /** Something above it is closing. The page scrolls along, so the header stays under the finger that tapped it. */
  private holdInPlace(item: HTMLElement) {
    this.stopHolding?.();
    const scroller = scrollerOf(this.el);
    const { top } = item.getBoundingClientRect();
    const until = performance.now() + CLOSING_MS * speedOf(this.el);
    const loop = frameLoop(() => {
      scroller.scrollTop += item.getBoundingClientRect().top - top;
      if (performance.now() < until) return true;
      this.stopHolding?.();
      return false;
    });
    this.stopHolding = () => {
      loop.stop();
      scroller.style.removeProperty('overflow-anchor');
    };
    scroller.style.setProperty('overflow-anchor', 'none'); // the browser would correct it a second time
    loop.start();
  }

  render() {
    return <slot />;
  }
}
