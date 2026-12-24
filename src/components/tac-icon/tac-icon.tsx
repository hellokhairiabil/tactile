import { Component, h, Prop } from '@stencil/core';
import { shapesOf } from './icons';

@Component({ tag: 'tac-icon', styleUrl: 'tac-icon.css', shadow: true })
export class TacIcon {
  /** Nama icon dari Lucide, misalnya `copy`. */
  @Prop({ reflect: true }) name!: string;

  /** Teks untuk screen reader. Kosongkan kalau icon-nya cuma hiasan. */
  @Prop() label = '';

  render() {
    return (
      <svg viewBox="0 0 24 24" role={this.label ? 'img' : undefined} aria-label={this.label || undefined} aria-hidden={this.label ? undefined : 'true'}>
        {shapesOf(this.name).map(([Tag, attrs]) => (
          <Tag {...attrs} />
        ))}
      </svg>
    );
  }
}
