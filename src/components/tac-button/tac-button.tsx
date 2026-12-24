import { AttachInternals, Component, Element, h, Host, Prop, State } from '@stencil/core';
import { speedOf } from '../../utils/motion';

const MIN_PRESS_MS = 90; // a quick tap is shorter than one frame of animation

/**
 * @slot - Isi tombol: teks, boleh ditambah `tac-icon`.
 */
@Component({ tag: 'tac-button', styleUrl: 'tac-button.css', shadow: { delegatesFocus: true }, formAssociated: true })
export class TacButton {
  @Element() el!: HTMLElement;

  /** Tampilan tombol. Cukup satu `primary` dalam satu layar. */
  @Prop({ reflect: true }) variant: 'primary' | 'secondary' | 'ghost' | 'danger' = 'primary';

  /** Ukuran yang terlihat. Area tap-nya tetap minimal 44px. */
  @Prop({ reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';

  /** Prosesnya masih jalan. Tombol tetap tertekan dan tap berikutnya diabaikan. */
  @Prop({ reflect: true }) busy = false;

  /** Tombol tidak bisa dipakai. */
  @Prop({ reflect: true }) disabled = false;

  /** Perannya di dalam form. */
  @Prop() type: 'button' | 'submit' | 'reset' = 'button';

  @AttachInternals() internals!: ElementInternals;

  @State() private blocked = false; // by a <fieldset disabled> around it

  private pressedAt = 0;

  formDisabledCallback(disabled: boolean) {
    this.blocked = disabled;
  }

  private press(button: HTMLElement) {
    if (this.busy) return;
    this.pressedAt = performance.now();
    button.setAttribute('data-pressed', '');
  }

  private release(button: HTMLElement) {
    const left = MIN_PRESS_MS * speedOf(button) - (performance.now() - this.pressedAt);
    setTimeout(() => button.removeAttribute('data-pressed'), Math.max(0, left));
  }

  /** On the inner button, to stop a busy click before the page hears it, and on the host, which also gets click() from a script. */
  private onClick(event: MouseEvent) {
    if (this.busy) {
      event.preventDefault();
      event.stopImmediatePropagation();
    } else if (event.currentTarget === this.el && !event.defaultPrevented) {
      // The real button lives in a shadow root, where the form can't see it.
      if (this.type === 'submit') this.internals.form?.requestSubmit();
      if (this.type === 'reset') this.internals.form?.reset();
    }
  }

  render() {
    const isPressKey = (event: KeyboardEvent) => event.key === ' ' || event.key === 'Enter';
    return (
      <Host onClick={(e: MouseEvent) => this.onClick(e)}>
        <button
          type="button"
          class="hit"
          disabled={this.disabled || this.blocked}
          aria-busy={this.busy ? 'true' : undefined}
          onClick={e => this.onClick(e)}
          onPointerDown={e => e.button === 0 && this.press(e.currentTarget as HTMLElement)}
          onPointerUp={e => this.release(e.currentTarget as HTMLElement)}
          onPointerLeave={e => this.release(e.currentTarget as HTMLElement)}
          onPointerCancel={e => this.release(e.currentTarget as HTMLElement)}
          onKeyDown={e => isPressKey(e) && !e.repeat && this.press(e.currentTarget as HTMLElement)}
          onKeyUp={e => isPressKey(e) && this.release(e.currentTarget as HTMLElement)}
          onBlur={e => this.release(e.currentTarget as HTMLElement)}
        >
          <span class="face">
            <slot />
          </span>
        </button>
      </Host>
    );
  }
}
