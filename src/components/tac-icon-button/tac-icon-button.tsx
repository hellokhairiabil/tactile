import { Component, Event, type EventEmitter, h, Host, Method, Prop, State } from '@stencil/core';
import { tick } from '../../utils/motion';

@Component({ tag: 'tac-icon-button', styleUrl: 'tac-icon-button.css', shadow: { delegatesFocus: true }, formAssociated: true })
export class TacIconButton {
  /** Nama icon, sama seperti `name` di `tac-icon`. */
  @Prop() icon!: string;

  /** Nama tombolnya. Wajib diisi, karena screen reader tidak bisa membaca gambar. */
  @Prop() label!: string;

  /** Cara icon bergerak saat `icon` berubah, sama seperti di `tac-icon`. */
  @Prop() motion: 'swap' | 'morph' | 'draw' | 'none' = 'swap';

  /** Isi kalau tombolnya bisa menyala dan mati, misalnya Suka. Untuk tombol biasa, kosongkan. */
  @Prop({ mutable: true, reflect: true }) pressed?: boolean;

  /** Ukuran yang terlihat. Area tap-nya tetap 44px. */
  @Prop({ reflect: true }) size: 'sm' | 'md' = 'md';

  /** Tombol tidak bisa dipakai. */
  @Prop({ reflect: true }) disabled = false;

  /** Dikirim saat orang menyalakan atau mematikan tombolnya. */
  @Event() tacChange!: EventEmitter<boolean>;

  @State() private blocked = false; // by a <fieldset disabled> around it

  private drawing?: HTMLTacIconElement;

  formDisabledCallback(disabled: boolean) {
    this.blocked = disabled;
  }

  /** Mengayunkan icon-nya, misalnya saat ada notifikasi baru. */
  @Method()
  async swing(): Promise<void> {
    await this.drawing?.swing();
  }

  // On the host, so calling click() on the component works too.
  private onClick(event: MouseEvent) {
    if (this.disabled || this.blocked) return event.stopImmediatePropagation();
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
          disabled={this.disabled || this.blocked}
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
