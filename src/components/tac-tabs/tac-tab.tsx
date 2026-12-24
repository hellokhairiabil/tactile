import { Component, h, Host, Prop } from '@stencil/core';

/**
 * @slot - Isi tab-nya.
 */
@Component({ tag: 'tac-tab', styles: ':host { display: block; }', shadow: true })
export class TacTab {
  /** Judul tab. */
  @Prop({ reflect: true }) heading = '';

  render() {
    return (
      <Host role="tabpanel" aria-label={this.heading}>
        <slot />
      </Host>
    );
  }
}
