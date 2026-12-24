import { Component, Element, Event, type EventEmitter, h, Host, Prop } from '@stencil/core';
import { prefersLessMotion, speedOf, tick } from '../../utils/motion';
import { type Column, directionOf, nextSort, type Row, sortRows } from './table-logic';

const GLIDE_MS = 280;

const rowsOf = (root: ShadowRoot) => Array.from(root.querySelectorAll<HTMLTableRowElement>('tbody tr[data-row]'));

/** What has to move for a row: its cells while it is a table row, the whole thing once it is stacked. */
const partsOf = (row: HTMLTableRowElement): HTMLElement[] => (getComputedStyle(row).display === 'table-row' ? Array.from(row.cells) : [row]);

/** Where the row is on screen right now, halfway glides included. */
const topOf = (row: HTMLTableRowElement) => partsOf(row)[0].getBoundingClientRect().top - row.closest('table')!.getBoundingClientRect().top;

@Component({ tag: 'tac-table', styleUrl: 'tac-table.css', shadow: true })
export class TacTable {
  /** Kolom: `key`, `label`, dan opsional `align`, `sortable`, `format`. Diisi lewat JavaScript. Kolom pertama jadi judul baris. */
  @Prop() columns: Column[] = [];

  /** Isi tabel, satu object per baris. Diisi lewat JavaScript. */
  @Prop() rows: Row[] = [];

  /** Judul di atas tabel. */
  @Prop() caption = '';

  /** Urutan sekarang: `harga` naik, `-harga` turun, kosong berarti urutan asli. */
  @Prop({ mutable: true, reflect: true }) sort = '';

  /** Dikirim saat user mengurutkan lewat judul kolom. Isinya nilai `sort` yang baru. */
  @Event() tacChange!: EventEmitter<string>;

  @Element() el!: HTMLElement;

  private ids = new WeakMap<Row, number>();
  private lastId = 0;
  private before = new Map<HTMLTableRowElement, number>();
  private byKeyboard = false;
  private status!: HTMLElement;

  componentWillRender() {
    this.before = new Map(rowsOf(this.el.shadowRoot!).map(row => [row, topOf(row)]));
  }

  componentDidRender() {
    const rows = rowsOf(this.el.shadowRoot!);
    const reordered = [...this.before.keys()].some((row, i) => rows[i] !== row);
    // Sorting by keyboard is instant, people do that over and over.
    if (reordered) this.glide(rows, !this.byKeyboard && !prefersLessMotion());
    this.byKeyboard = false;
  }

  /** FLIP: each row starts from where it was just seen and slides to its new place. */
  private glide(rows: HTMLTableRowElement[], animate: boolean) {
    const duration = GLIDE_MS * speedOf(this.el);
    const easing = getComputedStyle(this.el).getPropertyValue('--tac-out') || 'ease-out';
    for (const row of rows) {
      const parts = partsOf(row);
      parts.forEach(part => part.getAnimations().forEach(animation => animation.cancel()));
      const from = this.before.get(row);
      if (!animate || from === undefined) continue;
      const delta = from - topOf(row);
      if (Math.abs(delta) < 0.5) continue;
      const zIndex = delta > 0 ? 2 : 1; // rows on their way up pass over the others
      const frames = [
        { translate: `0 ${delta}px`, zIndex },
        { translate: '0 0', zIndex },
      ];
      parts.forEach(part => part.animate(frames, { duration, easing }));
    }
  }

  private idOf(row: Row): number {
    if (!this.ids.has(row)) this.ids.set(row, ++this.lastId);
    return this.ids.get(row)!;
  }

  private onSort({ key, label }: Column, event: MouseEvent) {
    tick();
    this.byKeyboard = event.detail === 0;
    this.sort = nextSort(this.sort ?? '', key);
    const order = { ascending: 'naik', descending: 'turun', none: '' }[directionOf(this.sort, key)];
    this.status.textContent = order ? `Diurutkan menurut ${label}, ${order}.` : 'Kembali ke urutan asli.';
    this.tacChange.emit(this.sort);
  }

  private renderHeader(column: Column) {
    const direction = column.sortable ? directionOf(this.sort ?? '', column.key) : undefined;
    return (
      <th key={column.key} role="columnheader" scope="col" aria-sort={direction} data-align={column.align} data-sortable={column.sortable}>
        {column.sortable ? (
          <button type="button" class="hit" onClick={e => this.onSort(column, e)}>
            <span>{column.label}</span>
            <span class="mark" aria-hidden="true">
              <tac-icon name="arrow-up" />
            </span>
          </button>
        ) : (
          column.label
        )}
      </th>
    );
  }

  private renderRow(row: Row, columns: Column[]) {
    return (
      <tr key={this.idOf(row)} role="row" data-row>
        {columns.map(({ key, label, align, format }, i) => {
          const value = row[key];
          const text = value !== undefined && format ? format(value) : value;
          return i === 0 ? (
            <th role="rowheader" scope="row" data-align={align}>
              {text}
            </th>
          ) : (
            <td role="cell" data-label={label} data-align={align}>
              <span>{text}</span>
            </td>
          );
        })}
      </tr>
    );
  }

  render() {
    // A framework passes undefined while the data is still on its way.
    const [columns, rows] = [this.columns ?? [], this.rows ?? []];
    return (
      <Host data-instant={this.byKeyboard}>
        <div class="frame">
          {/* The roles are spelled out because the stacked layout changes display, which drops them. */}
          <table role="table">
            {this.caption && <caption>{this.caption}</caption>}
            <thead role="rowgroup">
              <tr role="row">{columns.map(column => this.renderHeader(column))}</tr>
            </thead>
            <tbody role="rowgroup">
              {sortRows(rows, this.sort ?? '').map(row => this.renderRow(row, columns))}
              {!rows.length && (
                <tr role="row">
                  <td role="cell" class="empty" colSpan={columns.length || 1}>
                    Belum ada data.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <p class="sr-only" role="status" ref={el => (this.status = el!)} />
        </div>
      </Host>
    );
  }
}
