import { Component, Event, type EventEmitter, h, Host, Method, Prop } from '@stencil/core';
import { tick } from '../../utils/motion';

@Component({ tag: 'tac-icon-button', styleUrl: 'tac-icon-button.css', shadow: { delegatesFocus: true } })
export class TacIconButton {
  /** Nama icon, sama seperti `name` di `tac-icon`. */
  @Prop() icon!: string;

  /** Nama tombolnya. Wajib diisi, karena screen reader tidak bisa membaca gambar. */
  @Prop() label!: string;

  /** Cara icon bergerak saat `icon` berubah, sama seperti di `tac-icon`. */
  @Prop() motion: 'swap' | 'morph' | 'draw' | 'none' = 'swap';

  /** Sedang menyala atau tidak, untuk tombol seperti Suka. Kosongkan untuk tombol biasa. */
  @Prop({ mutable: true, reflect: true }) pressed?: boolean;

  /** Ukuran yang terlihat. Area tap-nya tetap minimal 44px. */
  @Prop({ reflect: true }) size: 'sm' | 'md' = 'md';

  /** Tombol tidak bisa dipakai. */
  @Prop({ reflect: true }) disabled = false;

  /** Dikirim saat user menyalakan atau mematikan tombolnya. Isinya `true` kalau menyala. */
  @Event() tacChange!: EventEmitter<boolean>;

  private drawing?: HTMLTacIconElement;

  /** Mengayunkan icon-nya, misalnya saat ada notifikasi baru. */
  @Method()
  async swing(): Promise<void> {
    await this.drawing?.swing();
  }

  // On the host, so calling click() on the component works too.
  private onClick(event: MouseEvent) {
    if (this.disabled) return event.stopImmediatePropagation();
    if (typeof this.pressed !== 'boolean') return;
    tick();
    this.pressed = !this.pressed;
    this.tacChange.emit(this.pressed);
  }

  render() {
    return (
      <Host onClick={(event: MouseEvent) => this.onClick(event)}>
        <button
          type="button"
          class="hit"
          disabled={this.disabled}
          aria-label={this.label}
          aria-pressed={typeof this.pressed === 'boolean' ? `${this.pressed}` : undefined}
        >
          <span class="face">
            <tac-icon name={this.icon} motion={this.motion} ref={el => (this.drawing = el)} />
          </span>
        </button>
      </Host>
    );
  }
}
