import { Component, h, Prop } from '@stencil/core';

let count = 0;

// The lines are drawn by the font: its `calt` rules swap in underlined letters. See scripts/mubazir-font.
@Component({ tag: 'tac-mubazir', styleUrl: 'tac-mubazir.css', shadow: { delegatesFocus: true } })
export class TacMubazir {
  /** Judul kotak teks. */
  @Prop() label = 'Tulisan';

  /** Isi kotak teks. */
  @Prop({ mutable: true }) value = '';

  /** Menggarisi frasa yang mubazir. */
  @Prop({ mutable: true, reflect: true }) marked = true;

  private readonly id = `mubazir-${++count}`;

  render() {
    return [
      <label htmlFor={this.id}>{this.label}</label>,
      <textarea id={this.id} spellcheck={false} value={this.value} onInput={e => (this.value = (e.target as HTMLTextAreaElement).value)} />,
      <tac-toggle label="Garisi kata mubazir" checked={this.marked} onTacChange={e => (this.marked = e.detail)} />,
    ];
  }
}
