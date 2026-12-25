import { Component, Element, h, Host, Listen, State } from '@stencil/core';
import { prefersLessMotion } from '../utils/motion';

const PASSED = 0.4; // a part is the current one once its title is above this share of the screen
const GLIDE_MS = 1000; // enough for a browser to scroll smoothly, however far

/** Jumps to a part of a long page, and shows which part you are in. */
@Component({ tag: 'site-toc', styleUrl: 'site-toc.css', shadow: false })
export class SiteToc {
  @Element() el!: HTMLElement;

  @State() titles: HTMLElement[] = []; // they come in while the page loads
  @State() here = -1;

  private nav!: HTMLElement;
  private goal?: HTMLElement; // the title that was jumped to, until the visitor moves on
  private arrival = 0;
  private readonly arrivals = new MutationObserver(() => this.collect());
  private readonly growth = new ResizeObserver(() => this.land());

  componentDidLoad() {
    this.arrivals.observe(this.el.parentElement!, { childList: true, subtree: true });
    this.collect();
  }

  disconnectedCallback() {
    this.arrivals.disconnect();
    this.growth.disconnect();
  }

  @Listen('wheel', { target: 'window', passive: true })
  @Listen('pointerdown', { target: 'window', passive: true })
  @Listen('keydown', { target: 'window' })
  moveOn() {
    this.goal = undefined;
    this.growth.disconnect();
  }

  private get gliding() {
    return this.goal !== undefined && performance.now() < this.arrival;
  }

  private collect() {
    const titles = Array.from(this.el.parentElement!.querySelectorAll<HTMLElement>('section > h2, section > .words > h2'));
    if (titles.length === this.titles.length) return;
    titles.forEach(title => (title.id = title.textContent!.toLowerCase().replaceAll(' ', '-')));
    this.titles = titles;
    this.locate();
  }

  /** The part that was jumped to, or else the first one with its title in the upper part of the screen. */
  @Listen('scroll', { target: 'window', passive: true })
  locate() {
    const { scrollY, innerHeight, document } = window;
    const tops = this.titles.map(title => title.getBoundingClientRect().top);
    const goal = this.titles.indexOf(this.goal!);
    if (this.gliding || (tops[goal] >= 0 && tops[goal] < innerHeight)) {
      this.here = goal;
      return;
    }
    this.moveOn(); // it is out of sight
    const next = tops.findIndex(top => top >= this.el.offsetHeight); // the ones before it are behind the menu
    const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2; // the last parts can be too short to get there
    this.here = atEnd || next < 0 ? tops.length - 1 : tops[next] < innerHeight * PASSED ? next : next - 1;
  }

  /** Again when the page grows above the title, which it does while it loads. */
  private land() {
    this.goal?.scrollIntoView({ behavior: this.gliding ? 'smooth' : 'instant' });
    this.locate();
  }

  componentDidRender() {
    const link = this.nav.children[this.here] as HTMLElement | undefined;
    if (link) this.nav.scrollLeft = link.offsetLeft - (this.nav.clientWidth - link.offsetWidth) / 2;
  }

  private jump(event: MouseEvent, title: HTMLElement) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    event.stopPropagation(); // not a change of page
    this.goal = title;
    this.growth.observe(this.el.parentElement!); // only now, because components that settle inside it make it complain
    this.arrival = event.detail && !prefersLessMotion() ? performance.now() + GLIDE_MS : 0; // the keyboard is instant
    this.land();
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
