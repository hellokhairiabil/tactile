import { Component, Element, h, Host, Prop } from '@stencil/core';
import { prefersLessMotion, speedOf } from '../../utils/motion';

const GLIDE_MS = 280;

interface Cell {
  x: number;
  y: number;
  width: number;
  height: number;
}

const cellOf = (item: HTMLElement): Cell => ({ x: item.offsetLeft, y: item.offsetTop, width: item.offsetWidth, height: item.offsetHeight });

/** How far a running glide still has the item away from its cell. */
function offsetOf(item: HTMLElement): [number, number] {
  const { translate } = getComputedStyle(item);
  const [x = 0, y = 0] = translate === 'none' ? [] : translate.split(' ').map(parseFloat);
  return [x, y];
}

/**
 * @slot - Item grid. Setiap elemen dapat satu sel.
 */
@Component({ tag: 'tac-grid', styleUrl: 'tac-grid.css', shadow: true })
export class TacGrid {
  /**
   * Lebar minimal satu kolom.
   * @min 6
   * @max 24
   * @step 1
   * @unit em
   */
  @Prop() columnWidth = 10;

  /**
   * Jarak antar item.
   * @min 0
   * @max 32
   * @unit px
   */
  @Prop() gap = 12;

  @Element() el!: HTMLElement;

  private observer?: ResizeObserver;
  private cells = new Map<HTMLElement, Cell>();
  private columns = 0;
  private glides = new WeakMap<HTMLElement, Animation>();

  connectedCallback() {
    this.observer = new ResizeObserver(() => this.settle());
    this.observer.observe(this.el);
  }

  componentDidRender() {
    this.settle(); // a new width or gap can change the columns without changing the size
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }

  /** Remembers where everything is, and glides there when the number of columns has changed. */
  private settle() {
    if (!this.el.offsetWidth) return;
    const items = Array.from(this.el.children) as HTMLElement[];
    const cells = new Map(items.map(item => [item, cellOf(item)]));
    const columns = new Set([...cells.values()].map(cell => cell.x)).size;
    if (this.columns && columns !== this.columns && !prefersLessMotion()) {
      for (const [item, cell] of cells) {
        const from = this.cells.get(item);
        if (from) this.glide(item, from, cell);
      }
    }
    this.cells = cells;
    this.columns = columns;
  }

  private glide(item: HTMLElement, from: Cell, to: Cell) {
    const [x, y] = offsetOf(item);
    this.glides.get(item)?.cancel();
    const radius = getComputedStyle(item).borderTopLeftRadius;
    // A wider cell is uncovered on the way, so it never lands on its neighbour and its text is never stretched.
    const hide = `inset(0 ${Math.max(0, to.width - from.width)}px ${Math.max(0, to.height - from.height)}px 0 round ${radius})`;
    const animation = item.animate(
      [
        { translate: `${from.x + x - to.x}px ${from.y + y - to.y}px`, clipPath: hide },
        { translate: '0px 0px', clipPath: `inset(0 0 0 0 round ${radius})` },
      ],
      { duration: GLIDE_MS * speedOf(this.el), easing: getComputedStyle(this.el).getPropertyValue('--tac-out') || 'ease-out' },
    );
    this.glides.set(item, animation);
  }

  render() {
    return (
      <Host style={{ '--column-width': `${this.columnWidth}em`, '--gap': `${this.gap}px` }}>
        <slot />
      </Host>
    );
  }
}
