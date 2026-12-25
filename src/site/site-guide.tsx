import { Component, Element, h, Host, Prop, State } from '@stencil/core';
import type { Guide, Look, Part } from './guide';
import { guides } from './guides';
import { contrastOf } from './looks';

/** From a number in the margin of the picture to the part it points at, in px. */
interface Pin {
  x: number;
  y: number;
  length: number;
}

const PIN_ROOM = 2.75; // rem between the component and its numbers
const LARGER = 2.5; // the component in the picture of its parts, if there is room for it
const TALL = 144; // px, as high as that makes it
const MARGIN = 16; // px
const SETTLE_MS = 80;

const inTag = (html: string, attrs: string) => html.replace(/^<([\w-]+)/, `<$1 ${attrs}`);
const comma = (value: number) => value.toLocaleString('id-ID', { maximumFractionDigits: 1 });
type Side = Part['side'];
const isAcross = (side: Side) => side === 'left' || side === 'right';

/** How a component is built, what it can look like and how it works without a mouse. */
@Component({ tag: 'site-guide', styleUrl: 'site-guide.css', shadow: false })
export class SiteGuide {
  @Element() el!: HTMLElement;
  /** The component it is about. */
  @Prop() tag!: string;

  @State() pins: Pin[] = [];
  @State() sizes: number[][] = [];
  @State() contrasts: number[] = [];

  private guide?: Guide;
  private readonly shown = new Map<HTMLElement, Look[]>(); // what each picture is of
  private readonly again = () => requestAnimationFrame(() => this.measure()); // not at once: measuring can change the size it was told about
  private readonly resizes = new ResizeObserver(this.again);
  private readonly looks = new MutationObserver(this.again); // another theme or text size

  componentWillLoad() {
    this.guide = guides[this.tag];
  }

  async componentDidLoad() {
    if (!this.guide) return;
    await Promise.all(Array.from(this.el.querySelectorAll<HTMLElement & { componentOnReady?(): Promise<unknown> }>('.sample *'), el => el.componentOnReady?.()));
    // Whatever moves jumps to where it ends up, so it can be measured.
    this.el.style.setProperty('--tac-speed', '0.001');
    await Promise.all(
      Array.from(this.shown, async ([sample, looks]) => {
        const el = sample.firstElementChild as HTMLElement;
        await this.guide!.setup?.(el);
        if (!el.isConnected) return; // the page was left again
        for (const look of looks) await look.show?.(el);
      }),
    );
    await new Promise(resolve => setTimeout(resolve, SETTLE_MS));
    this.el.style.removeProperty('--tac-speed');
    this.resizes.observe(this.el);
    this.looks.observe(document.documentElement, { attributes: true });
    this.measure();
  }

  disconnectedCallback() {
    this.resizes.disconnect();
    this.looks.disconnect();
  }

  private samples(where: string) {
    return Array.from(this.el.querySelectorAll<HTMLElement>(`${where} .sample > :first-child`));
  }

  private measure() {
    const { anatomy, measures = [], textOf } = this.guide!;
    const [whole] = this.samples('.anatomy');
    if (!whole.offsetWidth) return; // not on screen
    const room = PIN_ROOM * parseFloat(getComputedStyle(document.documentElement).fontSize);
    // Parts can stick out, like a tooltip does from its button.
    const boxes = () => [whole, ...anatomy.map(({ find }) => find(whole))].map(part => part.getBoundingClientRect());
    const edge = (side: Side, all = boxes()) => Math[side === 'top' || side === 'left' ? 'min' : 'max'](...all.map(box => box[side]));
    whole.parentElement!.style.scale = '1';
    const [width, height] = [edge('right') - edge('left'), edge('bottom') - edge('top')];
    const most = Math.max(1, Math.min(LARGER, TALL / height, (0.75 * whole.closest('.figure')!.clientWidth) / width));
    const scale = this.fit(whole, most, anatomy.some(({ side }) => isAcross(side)) ? room : 0, width);
    whole.parentElement!.style.marginBlock = `calc(4rem + ${(height * (scale - 1)) / 2}px)`;

    this.samples('figure').forEach(el => this.fit(el));
    const row = this.samples('.matrix');
    this.el.style.setProperty('--column', `${Math.max(...row.map(el => el.offsetWidth))}px`);
    row.forEach(el => this.fit(el));

    const figure = whole.closest('.figure')!.getBoundingClientRect();
    const all = boxes();
    this.pins = anatomy.map(({ side, at = 0.5 }, i) => {
      const part = all[i + 1];
      const x = side === 'left' ? edge('left', all) - room : side === 'right' ? part.right : part.left + part.width * at;
      const y = side === 'top' ? edge('top', all) - room : side === 'bottom' ? part.bottom : part.top + part.height * at;
      return { x: x - figure.left, y: y - figure.top, length: room + Math.abs(part[side] - edge(side, all)) };
    });
    this.sizes = this.samples('.sizes').map(el => measures.map(({ of }) => of(el)));
    if (textOf) this.contrasts = (this.guide!.variants ? this.samples('.variants') : [whole]).map(el => contrastOf(textOf(el)));
  }

  /** Never wider than its picture, which very large text would make it. */
  private fit(el: HTMLElement, most = 1, beside = 0, width = el.offsetWidth) {
    const scale = Math.min(most, (el.closest('.figure')!.clientWidth - 2 * (MARGIN + beside)) / width);
    el.parentElement!.style.scale = `${scale}`;
    return scale;
  }

  private renderSample(html: string, ...looks: Look[]) {
    return <div class="sample" innerHTML={inTag(html, looks.map(({ attrs = '' }) => attrs).join(' '))} ref={el => el && this.shown.set(el, looks)} />;
  }

  /** Pictures of the component, not things to use: the one to play with is at the top of the page. */
  private renderSamples(html: string, looks: Look[], more: (i: number) => string | number | undefined = () => undefined) {
    return looks.map((look, i) => (
      <figure>
        {this.renderSample(html, look)}
        <figcaption>
          <b lang="en">{look.name}</b>
          {more(i) && <span>{more(i)}</span>}
        </figcaption>
      </figure>
    ));
  }

  /** One row per state, with every value in the same order. */
  private renderMatrix(html: string, states: Look[], values: Look[]) {
    return states.map(state => (
      <div>
        <b lang="en">{state.name}</b>
        <div>{values.map(value => this.renderSample(html, value, state))}</div>
      </div>
    ));
  }

  private renderList(looks: Look[]) {
    return (
      <dl>
        {looks.map(({ name, text }) => (
          <div>
            <dt lang="en">{name}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    );
  }

  private renderSizes(sizes: Look[], measures: { name: string }[]) {
    return (
      // The roles are spelled out because the narrow layout changes display, which drops them.
      <table role="table">
        <thead role="rowgroup">
          <tr role="row">
            <td role="cell" />
            {sizes.map(({ name }) => (
              <th role="columnheader" scope="col" lang="en">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {measures.map(({ name }, row) => (
            <tr role="row">
              <th role="rowheader" scope="row">
                {name}
              </th>
              {sizes.map((_, i) => (
                <td role="cell">{this.sizes[i]?.[row]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  render() {
    if (!this.guide) return <Host hidden />;
    const { sample, short = sample, anatomy, variants = [], chooseBy, states = [], values = variants, sizes = [], measures = [], access, textOf } = this.guide;
    const contrast: Look = {
      name: 'Kontras teks',
      text: variants.length ? 'Minimal 4,5 banding 1 di semua variasi. Angkanya ada di bagian Variasi.' : `${comma(this.contrasts[0] ?? 0)} banding 1 di tema ini. Minimalnya 4,5.`,
    };
    const visible = access.filter(({ attrs, show }) => attrs || show);
    return (
      <Host>
        <section>
          <div class="words">
            <h2>Anatomi</h2>
            <p>Bagian-bagiannya, dan apa tugasnya.</p>
            <ol>
              {anatomy.map(({ name, text }) => (
                <li>
                  <b>{name}.</b> {text}
                </li>
              ))}
            </ol>
          </div>
          <div class="figure anatomy" inert>
            {this.renderSample(sample)}
            {this.pins.map(({ x, y, length }, i) => (
              <span class={`pin ${anatomy[i].side}`} style={{ left: `${x}px`, top: `${y}px`, [isAcross(anatomy[i].side) ? 'width' : 'height']: `${length}px` }}>
                <i>{i + 1}</i>
              </span>
            ))}
          </div>
        </section>

        {variants.length > 0 && (
          <section>
            <div class="words">
              <h2>Variasi</h2>
              <p>{chooseBy}</p>
              {this.renderList(variants)}
            </div>
            <div class="figure variants" inert>
              {this.renderSamples(sample, variants, i => this.contrasts[i] && `Kontras ${comma(this.contrasts[i])}`)}
            </div>
          </section>
        )}

        {states.length > 0 && (
          <section>
            <div class="words">
              <h2>State</h2>
              <p>
                {values.length > 0 && ['Dari kiri: ', <span lang="en">{values.map(({ name }) => name).join(', ')}</span>, '. ']}
                Gambarnya memakai CSS komponennya sendiri, jadi selalu sama dengan aslinya.
              </p>
              {this.renderList(states)}
            </div>
            <div class={{ figure: true, states: true, matrix: values.length > 0 }} inert>
              {values.length > 0 ? this.renderMatrix(short, states, values) : this.renderSamples(short, states)}
            </div>
          </section>
        )}

        {sizes.length > 0 && (
          <section>
            <div class="words">
              <h2>Ukuran</h2>
              <p>Dalam px, diukur langsung dari komponen di gambar. Perbesar teksnya, dan angkanya ikut berubah.</p>
              {this.renderSizes(sizes, measures)}
            </div>
            <div class="figure sizes" inert>
              {this.renderSamples(sample, sizes)}
            </div>
          </section>
        )}

        <section>
          <div class="words">
            <h2>Aksesibilitas</h2>
            <p>Supaya tetap bisa dipakai tanpa mouse, tanpa melihat layar, atau dengan jari yang besar.</p>
            {this.renderList(textOf ? [...access, contrast] : access)}
          </div>
          {visible.length > 0 && (
            <div class="figure access" inert>
              {this.renderSamples(short, visible)}
            </div>
          )}
        </section>
      </Host>
    );
  }
}
