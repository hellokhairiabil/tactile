import { Component, Element, Event, type EventEmitter, h, Prop } from '@stencil/core';
import { tick } from '../../utils/motion';

/**
 * @slot - Isi yang muncul saat item dibuka.
 */
@Component({ tag: 'tac-accordion-item', styleUrl: 'tac-accordion-item.css', shadow: { delegatesFocus: true } })
export class TacAccordionItem {
  @Element() el!: HTMLElement;

  /** Teks yang selalu terlihat, sekaligus tombol untuk membuka isinya. */
  @Prop() heading = '';

  /** Isinya sedang terbuka. */
  @Prop({ mutable: true, reflect: true }) open = false;

  /**
   * Tingkat heading-nya, supaya cocok dengan susunan heading di halaman kamu.
   * @min 2
   * @max 6
   */
  @Prop() level = 3;

  /** Dikirim saat item dibuka atau ditutup lewat tombolnya. Isinya `true` kalau terbuka. */
  @Event() tacChange!: EventEmitter<boolean>;

  private fold!: HTMLElement;
  private content!: HTMLElement;

  componentDidLoad() {
    this.content.addEventListener('beforematch', () => this.onFound());
  }

  componentDidRender() {
    if (this.open) {
      this.content.removeAttribute('hidden');
      this.content.inert = false;
    } else if (!this.content.hasAttribute('hidden')) {
      this.content.inert = true;
      void this.putAway();
    }
  }

  /** Once it has closed the browser hides the content, in a way that Ctrl+F can still look into. */
  private async putAway() {
    const moving = () => this.fold.getAnimations();
    await Promise.allSettled(moving().map(animation => animation.finished));
    if (this.open || moving().length) return;
    this.content.setAttribute('hidden', 'until-found');
    this.content.inert = false; // or it could not be found either
  }

  // The browser scrolls to the word right after this, so everything has to be in place at once.
  private onFound() {
    this.el.setAttribute('data-instant', '');
    this.el.setAttribute('open', '');
    this.tacChange.emit(true);
  }

  private toggle(event: MouseEvent) {
    const byKeyboard = event.detail === 0;
    this.el.toggleAttribute('data-instant', byKeyboard);
    this.open = !this.open;
    tick();
    this.tacChange.emit(this.open);
  }

  render() {
    const Heading = `h${Math.min(6, Math.max(2, this.level))}` as 'h3';
    return [
      <Heading>
        <button type="button" aria-expanded={this.open ? 'true' : 'false'} aria-controls="content" onClick={e => this.toggle(e)}>
          {this.heading}
          <span class="key" aria-hidden="true" />
        </button>
      </Heading>,
      <div class="fold" ref={el => (this.fold = el!)}>
        <div id="content" ref={el => (this.content = el!)}>
          <div class="text">
            <slot />
          </div>
        </div>
      </div>,
    ];
  }
}
