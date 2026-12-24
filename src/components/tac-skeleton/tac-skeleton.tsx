import { Component, Element, h, Host, Prop, State, Watch } from '@stencil/core';
import { speedOf } from '../../utils/motion';

const GRACE_MS = 150; // shorter waits show nothing, a flash is worse than a pause

/**
 * @slot - Isi yang tampil setelah selesai dimuat.
 */
@Component({ tag: 'tac-skeleton', styleUrl: 'tac-skeleton.css', shadow: true })
export class TacSkeleton {
  /** Isinya masih dimuat. */
  @Prop({ reflect: true }) loading = false;

  /**
   * Jumlah baris skeleton. Samakan dengan isinya supaya layout tidak bergeser.
   * @min 1
   * @max 6
   */
  @Prop() lines = 3;

  @Element() el!: HTMLElement;

  @State() private shown = false;

  private timer = 0;
  private ready = false; // whether the content has ever been there to see
  private covering = false; // the placeholder lies over existing content instead of taking its own room

  connectedCallback() {
    if (this.loading) this.wait();
  }

  componentWillLoad() {
    this.ready = !this.loading;
  }

  @Watch('loading')
  onLoading(loading: boolean) {
    clearTimeout(this.timer);
    if (loading) {
      this.covering = this.el.offsetHeight > 0;
      this.wait();
    } else {
      this.shown = false;
      this.ready = true;
    }
  }

  componentDidRender() {
    // Starting every sheen at time zero keeps them in step, whenever each one appeared.
    for (const animation of this.el.shadowRoot!.getAnimations()) {
      if (animation instanceof CSSAnimation) animation.startTime = 0;
    }
  }

  disconnectedCallback() {
    clearTimeout(this.timer);
  }

  private wait() {
    this.timer = window.setTimeout(() => (this.shown = true), GRACE_MS * speedOf(this.el));
  }

  render() {
    const lines = Math.min(6, Math.max(1, Math.round(this.lines) || 1));
    const hidden = this.loading && (this.shown || !this.ready);
    return (
      <Host aria-busy={this.loading ? 'true' : 'false'}>
        <div class={{ content: true, hidden }} aria-hidden={this.loading ? 'true' : undefined} {...{ inert: this.loading }}>
          <slot />
        </div>
        <div class={{ lines: true, shown: this.shown, covering: this.covering || !this.loading }} aria-hidden="true">
          {Array.from({ length: lines }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      </Host>
    );
  }
}
