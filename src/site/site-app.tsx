import { Component, Env, h, Host, Listen, State } from '@stencil/core';
import { prefersLessMotion } from '../utils/motion';
import { type Demo, groups, slugOf } from './demo';
import { demos } from './registry';

const REPO = 'https://github.com/hellokhairiabil/tactile';
const byGroup = groups.map(group => ({ group, items: demos.filter(d => d.group === group) })).filter(({ items }) => items.length);
const ordered = byGroup.flatMap(({ items }) => items);
const slugFromUrl = () => location.pathname.replaceAll('/', '');

@Component({ tag: 'site-app', styleUrl: 'site-app.css', shadow: false })
export class SiteApp {
  @State() slug = slugFromUrl();

  private rendered?: () => void;
  private index!: HTMLTacDialogElement;

  componentWillLoad() {
    history.scrollRestoration = 'manual';
    if (this.slug && !this.demo) {
      history.replaceState(null, '', '/'); // an old or mistyped link still shows everything there is
      this.slug = '';
    }
    this.updateTitle();
  }

  componentDidRender() {
    this.rendered?.();
    this.rendered = undefined;
  }

  @Listen('popstate', { target: 'window' })
  onPop() {
    this.go(slugFromUrl(), history.state?.scroll ?? 0);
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
    history.replaceState({ scroll: scrollY }, '');
    history.pushState(null, '', link.href);
    this.go(slugFromUrl(), 0, { moveFocus: true, grow: !fromIndex });
  }

  private skip = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    document.querySelector('main')!.focus();
  };

  private get demo(): Demo | undefined {
    return demos.find(demo => slugOf(demo) === this.slug);
  }

  private updateTitle() {
    document.title = this.demo ? `${this.demo.name} | tactile` : 'tactile, design system yang bisa dimainkan';
  }

  // The stage of the opened component grows out of its place on the home page, and back.
  private go(slug: string, scroll: number, { moveFocus = false, grow = true } = {}) {
    const from = this.slug || slug;
    const change = () =>
      new Promise<void>(resolve => {
        this.rendered = () => {
          this.updateTitle();
          scrollTo(0, scroll);
          this.nameStage(this.slug || from);
          if (moveFocus) document.querySelector<HTMLElement>('main')!.focus({ preventScroll: true });
          resolve();
        };
        this.slug = slug;
      });
    if (!grow || !document.startViewTransition || prefersLessMotion()) return void change();
    this.nameStage(this.slug || from);
    document.startViewTransition(change).finished.finally(() => this.nameStage());
  }

  private nameStage(slug?: string) {
    document.querySelectorAll<HTMLElement>('[data-slug]').forEach(el => {
      el.style.viewTransitionName = el.dataset.slug === slug ? 'stage' : '';
    });
  }

  private renderHome() {
    return [
      <h1>Yang kuning bisa dimainkan.</h1>,
      <p class="lead">
        Design system kecil berisi {demos.length} web component. Semuanya aktif: tap, geser, atau pakai keyboard.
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
      <site-detail demo={demo} key={demo.tag} data-slug={slugOf(demo)} />,
      <nav class="next" aria-label="Lanjut">
        <a href={`/${slugOf(next)}`}>Berikutnya: {next.name}</a>
      </nav>,
    ];
  }

  render() {
    return (
      <Host>
        <a class="skip" href="#isi" onClick={this.skip}>
          Langsung ke isi
        </a>
        <header>
          <a class="brand" href="/">
            <i aria-hidden="true" />
            tactile
          </a>
          <span>{Env.version}</span>
          <a href={REPO}>GitHub</a>
        </header>
        <main id="isi" tabindex="-1">
          {this.demo ? this.renderDetail(this.demo) : this.renderHome()}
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
