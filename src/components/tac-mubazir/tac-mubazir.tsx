import { Component, Event, type EventEmitter, h, Prop } from '@stencil/core';

// The lines are drawn by the font: its `calt` rules swap in underlined letters. See scripts/mubazir-font.
@Component({ tag: 'tac-mubazir', styleUrl: 'tac-mubazir.css', shadow: { delegatesFocus: true } })
export class TacMubazir {
  /** Judul kotak teks. */
  @Prop() label = 'Tulisan';

  /** Isi kotak teks. */
  @Prop({ mutable: true }) value = '';

  /** Menggarisi frasa yang mubazir. */
  @Prop({ mutable: true, reflect: true }) marked = true;

  /** Dikirim setiap user mengubah isinya. */
  @Event() tacChange!: EventEmitter<string>;

  private onInput(event: InputEvent) {
    this.value = (event.target as HTMLTextAreaElement).value;
    this.tacChange.emit(this.value);
  }

  private onToggle(event: CustomEvent<boolean>) {
    event.stopPropagation(); // our own tacChange is about the text
    this.marked = event.detail;
  }

  render() {
    return [
      <label htmlFor="text">{this.label}</label>,
      <textarea id="text" spellcheck={false} value={this.value} onInput={e => this.onInput(e as InputEvent)} />,
      <tac-toggle label="Garisi kata mubazir" checked={this.marked} onTacChange={e => this.onToggle(e)} />,
    ];
  }
}
