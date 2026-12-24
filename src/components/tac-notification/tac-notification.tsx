import { Component, Event, type EventEmitter, h, Host, Prop } from '@stencil/core';
import { tick } from '../../utils/motion';

/**
 * @slot - Isi pesan.
 * @slot icon - Icon di depan, opsional.
 * @slot actions - Tombol aksi, opsional.
 */
@Component({ tag: 'tac-notification', styleUrl: 'tac-notification.css', shadow: { delegatesFocus: true } })
export class TacNotification {
  /** Judul notifikasi. */
  @Prop() heading = '';

  /** Waktu, ditulis apa adanya, misalnya `10.42` atau `Kemarin`. */
  @Prop() time = '';

  /** Belum dibaca. */
  @Prop({ mutable: true, reflect: true }) unread = false;

  /** Dikirim saat user menandai notifikasinya terbaca. Isinya nilai `unread` yang baru, yaitu `false`. */
  @Event() tacChange!: EventEmitter<boolean>;

  private byKeyboard = false;
  private said = '';

  private read(event: MouseEvent) {
    if (!this.unread) return;
    this.byKeyboard = event.detail === 0;
    tick();
    this.said = 'Sudah dibaca.';
    this.unread = false;
    this.tacChange.emit(false);
  }

  render() {
    return (
      <Host data-instant={this.byKeyboard}>
        <span class="icon">
          <slot name="icon" />
          <span class="dot" aria-hidden="true" />
        </span>
        <div class="content">
          <div class="body">
            <div class="text">
              {/* Stretched over the whole row. aria-disabled, not disabled, so focus stays after reading. */}
              <button type="button" aria-disabled={this.unread ? undefined : 'true'} aria-describedby="state message time" onClick={e => this.read(e)}>
                {this.heading}
              </button>
              <div id="message">
                <slot />
              </div>
            </div>
            <span id="time" class="time">
              {this.time}
            </span>
          </div>
          <div class="actions">
            <slot name="actions" />
          </div>
        </div>
        <span id="state" hidden>
          {this.unread ? 'Belum dibaca.' : 'Sudah dibaca.'}
        </span>
        <span class="sr-only" role="status">
          {this.unread ? '' : this.said}
        </span>
      </Host>
    );
  }
}
