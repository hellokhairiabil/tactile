import { Component, h, Host, Prop } from '@stencil/core';

/**
 * @slot - Nama aksinya.
 */
@Component({ tag: 'tac-menu-item', styleUrl: 'tac-menu-item.css', shadow: true })
export class TacMenuItem {
  /** Nama icon di depan teks. */
  @Prop() icon?: string;

  /** Dikirim lewat `tacSelect`. Kalau kosong, teksnya yang dikirim. */
  @Prop() value?: string;

  /** Tampilan item. `danger` untuk aksi yang merusak, misalnya menghapus. */
  @Prop({ reflect: true }) variant: 'default' | 'danger' = 'default';

  /** Terlihat tapi tidak bisa dipilih. */
  @Prop({ reflect: true }) disabled = false;

  render() {
    return (
      <Host role="menuitem" tabindex="-1" aria-disabled={this.disabled ? 'true' : undefined}>
        {this.icon && <tac-icon name={this.icon} />}
        <slot />
      </Host>
    );
  }
}
