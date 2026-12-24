import { Component, Element, h, Host, State } from '@stencil/core';
import { prefersLessMotion } from '../utils/motion';

const PASSED = 0.4; // a part is the current one once its title is above this share of the screen

/** Jumps to a part of a long page, and shows which part you are in. */
@Component({ tag: 'site-toc', styleUrl: 'site-toc.css', shadow: false })
export class SiteToc {
  @Element() el!: HTMLElement;

  @State() titles: HTMLElement[] = []; // they come in while the page loads
  @State() here = -1;

  private nav!: HTMLElement;
  private readonly arrivals = new MutationObserver(() => this.collect());
  private readonly passing = new IntersectionObserver(() => this.locate(), { rootMargin: `0px 0px ${(PASSED - 1) * 100}% 0px` });

  componentDidLoad() {
    this.arrivals.observe(this.el.parentElement!, { childList: true, subtree: true });
    this.collect();
  }

  disconnectedCallback() {
    this.arrivals.disconnect();
    this.passing.disconnect();
  }

  private collect() {
    const titles = Array.from(this.el.parentElement!.querySelectorAll<HTMLElement>('section > h2, section > .words > h2'));
    if (titles.length === this.titles.length) return;
    titles.filter(title => !this.titles.includes(title)).forEach(title => this.passing.observe(title));
    titles.forEach(title => (title.id = title.textContent!.toLowerCase().replaceAll(' ', '-')));
    this.titles = titles;
  }

  private locate() {
    const { scrollY, innerHeight, document } = window;
    const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2; // the last parts can be too short to get there
    const passed = this.titles.filter(title => title.getBoundingClientRect().top < innerHeight * PASSED);
    this.here = (atEnd ? this.titles : passed).length - 1;
  }

  componentDidRender() {
    const link = this.nav.children[this.here] as HTMLElement | undefined;
    if (link) this.nav.scrollLeft = link.offsetLeft - (this.nav.clientWidth - link.offsetWidth) / 2;
  }

  private jump(event: MouseEvent, title: HTMLElement) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    event.stopPropagation(); // not a change of page
    title.scrollIntoView({ behavior: event.detail && !prefersLessMotion() ? 'smooth' : 'instant' }); // the keyboard is instant
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }

  render() {
    return (
      <Host>
        <nav aria-label="Di halaman ini" ref={el => (this.nav = el!)}>
          {this.titles.map((title, i) => (
            <a href={`#${title.id}`} aria-current={i === this.here ? 'true' : undefined} onClick={event => this.jump(event, title)}>
              {title.textContent}
            </a>
          ))}
        </nav>
      </Host>
    );
  }
}
