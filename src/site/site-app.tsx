import { Component, Element, Env, h, Host, Listen, setErrorHandler, State } from '@stencil/core';
import { prefersLessMotion } from '../utils/motion';
import { type Demo, groups, slugOf } from './demo';
import { demos } from './registry';

const REPO = 'https://github.com/hellokhairiabil/tactile';
/** Neighbours are about as tall as each other, so no slab in a row stays half empty. New ones join at the end. */
const ORDER = 'Button, Toggle, Icon Button, Icon, Dock, Carousel, Accordion, Tabs, Fold, Toast, Dialog, Menu, Tooltip, Grid, Skeleton, Notification, Table, Input, Segmented, Checkbox, Slider, Stepper, Mubazir'.split(', ');
const placeOf = ({ name }: Demo) => ORDER.indexOf(name) + 1 || ORDER.length + 1;
const itemsOf = (group: string) => demos.filter(d => d.group === group).sort((a, b) => placeOf(a) - placeOf(b));
const byGroup = groups.map(group => ({ group, items: itemsOf(group) })).filter(({ items }) => items.length);
const ordered = byGroup.flatMap(({ items }) => items);
const slugFromUrl = () => location.pathname.replaceAll('/', '');

const demoOf = (slug: string) => demos.find(demo => slugOf(demo) === slug);

// Components load when they are first needed, and by then a release can have replaced their files. See index.html.
setErrorHandler((error: Error, el) => {
  console.error(error, el);
  if (/import(ed|ing)/i.test(error.message)) (window as { loadAgain?(): void }).loadAgain?.();
});

const PATIENCE_MS = 400; // a page shows up after this, finished or not, animated or not

/** Resolves when the components in a view have rendered. */
async function settled(view: HTMLElement) {
  const ready = (selector: string) =>
    Promise.all(Array.from(view.querySelectorAll<HTMLElement & { componentOnReady?(): Promise<unknown> }>(selector), el => el.componentOnReady?.()));
  const all = ready('site-detail').then(() => ready('site-stage')).then(() => ready('site-stage *'));
  await Promise.race([all, new Promise(resolve => setTimeout(resolve, PATIENCE_MS))]);
}

@Component({ tag: 'site-app', styleUrl: 'site-app.css', shadow: false })
export class SiteApp {
  @Element() el!: HTMLElement;

  @State() slug = slugFromUrl();
  @State() waiting?: string; // the page being prepared
  @State() homeSeen = false; // once opened, home stays around, so going back is instant and nothing resets

  private turn = 0;
  private onRender: (() => void)[] = [];
  private index!: HTMLTacDialogElement;

  componentWillLoad() {
    history.scrollRestoration = 'manual';
    if (this.slug && !this.demo) {
      history.replaceState(null, '', '/'); // an old or mistyped link still shows everything there is
      this.slug = '';
    }
    this.homeSeen = !this.slug;
    this.updateTitle();
  }

  componentDidLoad() {
    this.el.querySelector('.menu [aria-current]')?.scrollIntoView({ block: 'nearest' });
  }

  componentDidRender() {
    this.onRender.splice(0).forEach(resolve => resolve());
  }

  @Listen('popstate', { target: 'window' })
  onPop(event: PopStateEvent) {
    const { scroll = 0, left } = history.state ?? {};
    // After a swipe back on an iPhone the page has already slid into view, so it must not move again.
    void this.go(slugFromUrl(), scroll, { left, grow: !event.hasUAVisualTransition });
  }

  @Listen('click')
  onClick(event: MouseEvent) {
    const link = (event.target as Element).closest('a');
    if (!link || link.origin !== location.origin || link.target) return;
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const fromIndex = this.index.contains(link);
    void this.index.close();
    if (link.pathname === location.pathname) return scrollTo({ top: 0 });
    history.replaceState({ scroll: scrollY, left: fromIndex ? undefined : link.getAttribute('href') }, '');
    history.pushState(null, '', link.href);
    void this.go(slugFromUrl(), 0, { grow: !fromIndex });
  }

  private skip = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    document.querySelector('main')!.focus();
  };

  private get demo(): Demo | undefined {
    return demoOf(this.slug);
  }

  private updateTitle() {
    document.title = this.demo ? `${this.demo.name} | tactile` : 'tactile, design system yang bisa dimainkan';
  }

  private viewOf(slug: string) {
    return this.el.querySelector<HTMLElement>(`[data-view="${slug}"]`);
  }

  /**
   * Prepares the next page out of sight, then swaps. The swap is done by hand: a view transition holds
   * back the frames Stencil needs to render, so waiting for a render inside it would freeze the page.
   */
  private async go(slug: string, scroll: number, { left, grow = true }: { left?: string; grow?: boolean } = {}) {
    const turn = ++this.turn;
    this.waiting = slug;
    this.homeSeen ||= !slug;
    // Loops, because a tap during loading can hear the end of an earlier render first.
    while (!this.viewOf(slug)) await new Promise<void>(resolve => this.onRender.push(resolve));
    const next = this.viewOf(slug)!;
    await settled(next);
    if (turn !== this.turn) return; // someone was faster with another link
    if (slug === this.slug) {
      this.waiting = undefined; // back before anything had changed
      return;
    }

    const shared = this.slug || slug; // the component both pages show
    const old = this.viewOf(this.slug)!;
    let late = 0;
    // All at once: between the page and `slug` saying different things, a quick back would get lost.
    const swap = () => {
      clearTimeout(late);
      this.nameStage(old);
      if (turn !== this.turn) return; // went back in the frame before this one
      this.nameStage(next, shared);
      old.hidden = true;
      next.hidden = false;
      next.classList.remove('waiting');
      this.slug = slug;
      this.waiting = undefined;
      this.updateTitle();
      scrollTo(0, scroll);
      this.focusIn(next, left);
    };
    if (!grow || !document.startViewTransition || prefersLessMotion()) {
      swap();
      return this.nameStage(next);
    }
    this.nameStage(old, shared);
    const transition = document.startViewTransition(swap);
    late = window.setTimeout(() => transition.skipTransition(), PATIENCE_MS); // skipping still swaps
    transition.ready.catch(() => {}); // skipped, also when the next tap comes first
    void transition.finished.finally(() => this.nameStage(next));
  }

  /** The old page takes its focus with it. A new page starts at its title, going back at the link you left by. */
  private focusIn(view: HTMLElement, left?: string) {
    const link = left ? view.querySelector<HTMLElement>(`a[href="${left}"]`) : null;
    const title = view.querySelector<HTMLElement>('h1'); // not there yet when the page took too long
    (link ?? title ?? this.el.querySelector('main')!).focus({ preventScroll: true });
  }

  /** The stage of the opened component grows out of its place on the home page, and back. */
  private nameStage(view: HTMLElement, slug?: string) {
    view.querySelectorAll<HTMLElement>('[data-slug]').forEach(el => {
      el.style.viewTransitionName = el.dataset.slug === slug ? (el.classList.contains('fill') ? 'stage-fill' : 'stage') : '';
    });
  }

  private renderHome() {
    return [
      <h1 tabindex="-1">Yang kuning bisa dimainkan.</h1>,
      <p class="lead">
        Design system kecil berisi {demos.length} web component. Semuanya bisa langsung dicoba: tap, geser, atau pakai keyboard.
      </p>,
      byGroup.map(({ group, items }) => (
        <section class="group" key={group}>
          <h2>{group}</h2>
          <div class="slabs">
            {items.map(demo => (
              <article class={{ slab: true, [demo.width ?? 'normal']: true }} key={demo.tag}>
                <site-stage demo={demo} data-slug={slugOf(demo)} />
                <div class="about">
                  <h3>
                    <a href={`/${slugOf(demo)}`}>{demo.name}</a>
                  </h3>
                  <p>{demo.summary}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )),
    ];
  }

  /** On a wide screen, every component is one click away. The marker moves on the click, not when the page is ready. */
  private renderMenu() {
    const here = this.waiting ?? this.slug;
    const link = (slug: string, name: string) => (
      <li>
        <a href={`/${slug}`} aria-current={slug === here ? 'page' : undefined}>
          {name}
        </a>
      </li>
    );
    return (
      <nav class="menu" aria-label="Komponen">
        <ul>{link('', 'Semua komponen')}</ul>
        {byGroup.map(({ group, items }) => [
          <p id={`menu-${group}`}>{group}</p>,
          <ul aria-labelledby={`menu-${group}`}>{items.map(demo => link(slugOf(demo), demo.name))}</ul>,
        ])}
      </nav>
    );
  }

  private renderIndex() {
    return (
      <tac-dialog heading="Semua komponen" ref={el => (this.index = el!)}>
        <nav class="index" aria-label="Semua komponen">
          {byGroup.map(({ group, items }) => (
            <div key={group}>
              <h3>{group}</h3>
              {items.map(demo => (
                <a href={`/${slugOf(demo)}`} aria-current={demo === this.demo ? 'page' : undefined}>
                  {demo.name}
                </a>
              ))}
            </div>
          ))}
        </nav>
        {/* Escape and swiping down need a keyboard or a steady finger. */}
        <tac-button variant="secondary" onClick={() => void this.index.close()}>
          Tutup
        </tac-button>
      </tac-dialog>
    );
  }

  private renderDetail(demo: Demo) {
    const at = ordered.indexOf(demo);
    const next = ordered[(at + 1) % ordered.length];
    return [
      <nav class="crumbs" aria-label="Kembali">
        <a href="/">Semua komponen</a>
      </nav>,
      <site-detail demo={demo} />,
      <nav class="next" aria-label="Lanjut">
        <a href={`/${slugOf(next)}`}>Berikutnya: {next.name}</a>
      </nav>,
    ];
  }

  private renderViews() {
    const slugs = new Set([...(this.homeSeen ? [''] : []), this.slug, ...(this.waiting === undefined ? [] : [this.waiting])]);
    return [...slugs].map(slug => {
      const demo = demoOf(slug);
      const waiting = slug === this.waiting && slug !== this.slug;
      return (
        <div key={slug || 'home'} data-view={slug} class={{ view: true, waiting }} hidden={slug !== this.slug && !waiting}>
          {demo ? this.renderDetail(demo) : this.renderHome()}
        </div>
      );
    });
  }

  render() {
    return (
      <Host>
        <a class="skip" href="#isi" onClick={this.skip}>
          Langsung ke isi
        </a>
        <div class="side">
          <header>
            <a class="brand" href="/">
              <img src="/assets/icon.svg" alt="" width="22" height="22" />
              tactile
            </a>
            <span>{Env.version}</span>
            <a href={REPO}>GitHub</a>
          </header>
          {this.renderMenu()}
        </div>
        <main id="isi" tabindex="-1">
          {this.renderViews()}
          <footer>
            Dibuat oleh Abil dengan Stencil {Env.stencil}. <a href={REPO}>Lihat source code</a>
          </footer>
        </main>
        <site-tools onOpenIndex={() => void this.index.show()} />
        {this.renderIndex()}
      </Host>
    );
  }
}
