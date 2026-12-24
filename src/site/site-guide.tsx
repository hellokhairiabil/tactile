import { Component, Element, h, Host, Prop, State } from '@stencil/core';
import type { Guide, Look } from './demo';
import { contrastOf } from './looks';

/** From a number in the margin of the picture to the part it points at, in px. */
interface Pin {
  x: number;
  y: number;
  length: number;
}

const PIN_ROOM = 2.75; // rem between the component and its numbers
const LARGER = 1.6; // the component in the picture of its parts, if there is room for it
const MARGIN = 16; // px

const inTag = (html: string, attrs = '') => html.replace(/^<([\w-]+)/, `<$1 ${attrs}`);
const comma = (value: number) => value.toLocaleString('id-ID', { maximumFractionDigits: 1 });

/** How a component is built, what it can look like and how it works without a mouse. */
@Component({ tag: 'site-guide', styleUrl: 'site-guide.css', shadow: false })
export class SiteGuide {
  @Element() el!: HTMLElement;
  @Prop() guide!: Guide;

  @State() pins: Pin[] = [];
  @State() sizes: number[][] = [];
  @State() contrasts: number[] = [];

  private readonly resizes = new ResizeObserver(() => this.measure());
  private readonly looks = new MutationObserver(() => requestAnimationFrame(() => this.measure())); // another theme or text size

  async componentDidLoad() {
    const { variants, states, access } = this.guide;
    await Promise.all(Array.from(this.el.querySelectorAll<HTMLElement & { componentOnReady?(): Promise<unknown> }>('.sample *'), el => el.componentOnReady?.()));
    this.samples('.states').forEach((el, i) => states[Math.floor(i / variants.length)].show?.(el));
    this.samples('.access').forEach((el, i) => access[i].show?.(el));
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
    const { anatomy, measures, textOf } = this.guide;
    const [whole] = this.samples('.anatomy');
    if (!whole?.offsetWidth) return; // not on screen
    this.fit(whole, LARGER);
    this.samples('figure').forEach(el => this.fit(el));
    const figure = whole.closest('.figure')!.getBoundingClientRect();
    const all = whole.getBoundingClientRect();
    const room = PIN_ROOM * parseFloat(getComputedStyle(document.documentElement).fontSize);
    this.pins = anatomy.map(({ find, side, at = 0.5 }) => {
      const part = find(whole).getBoundingClientRect();
      const top = side === 'top';
      const y = top ? all.top - figure.top - room : part.bottom - figure.top;
      return { x: part.left - figure.left + part.width * at, y, length: top ? room - 2 : all.bottom - part.bottom + room };
    });
    this.sizes = this.samples('.sizes').map(el => measures.map(({ of }) => of(el)));
    this.contrasts = this.samples('.variants').map(el => contrastOf(textOf(el)));
  }

  /** Very large text can make a component wider than its picture. */
  private fit(el: HTMLElement, scale = 1) {
    const room = el.closest('.figure')!.clientWidth - 2 * MARGIN;
    el.parentElement!.style.scale = `${Math.min(scale, room / el.offsetWidth)}`;
  }

  private renderSample(html: string, { attrs }: { attrs?: string } = {}) {
    return <div class="sample" innerHTML={inTag(html, attrs)} />;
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

  render() {
    const { sample, short, anatomy, variants, states, sizes, measures, access } = this.guide;
    return (
      <Host>
        <section>
          <div class="words">
            <h2>Anatomi</h2>
            <p>Apa saja bagiannya, dan mana yang bergerak.</p>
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
              <span class={{ pin: true, below: anatomy[i].side === 'bottom' }} style={{ left: `${x}px`, top: `${y}px`, height: `${length}px` }}>
                <i>{i + 1}</i>
              </span>
            ))}
          </div>
        </section>

        <section>
          <div class="words">
            <h2>Variasi</h2>
            <p>Pilih dari seberapa penting aksinya.</p>
            {this.renderList(variants)}
          </div>
          <div class="figure variants" inert>
            {this.renderSamples(sample, variants, i => this.contrasts[i] && `Kontras ${comma(this.contrasts[i])}`)}
          </div>
        </section>

        <section>
          <div class="words">
            <h2>State</h2>
            <p>
              Dari kiri: <span lang="en">{variants.map(({ name }) => name).join(', ')}</span>. Gambarnya memakai CSS komponennya sendiri, jadi selalu sama dengan
              aslinya.
            </p>
            {this.renderList(states)}
          </div>
          <div class="figure states" inert>
            {states.map(state => (
              <div>
                <b lang="en">{state.name}</b>
                <div>{variants.map(variant => this.renderSample(short, { attrs: `${variant.attrs ?? ''} ${state.attrs ?? ''}` }))}</div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div class="words">
            <h2>Ukuran</h2>
            <p>Dalam px, diukur langsung dari tombol di gambar. Perbesar teksnya, dan angkanya ikut berubah.</p>
            {/* The roles are spelled out because the narrow layout changes display, which drops them. */}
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
          </div>
          <div class="figure sizes" inert>
            {this.renderSamples(sample, sizes)}
          </div>
        </section>

        <section>
          <div class="words">
            <h2>Aksesibilitas</h2>
            <p>Supaya tetap bisa dipakai tanpa mouse, tanpa melihat layar, atau dengan jari yang besar.</p>
            {this.renderList([...access, { name: 'Kontras teks', text: 'Minimal 4,5 banding 1 di semua variasi. Angkanya ada di bagian Variasi.' }])}
          </div>
          <div class="figure access" inert>
            {this.renderSamples(short, access)}
          </div>
        </section>
      </Host>
    );
  }
}
