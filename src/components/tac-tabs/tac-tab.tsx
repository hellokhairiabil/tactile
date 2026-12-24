import { Component, h, Host, Prop } from '@stencil/core';

/**
 * @slot - Isi panelnya.
 */
@Component({ tag: 'tac-tab', styles: ':host { display: block; }', shadow: true })
export class TacTab {
  /** Teks di tab-nya. */
  @Prop({ reflect: true }) heading = '';

  render() {
    return (
      <Host role="tabpanel" aria-label={this.heading}>
        <slot />
      </Host>
    );
  }
}
