import { Component, h, State } from '@stencil/core';

const SAMPLE = 'Filmnya sangat bagus sekali.\nKita kumpul agar supaya jelas.\nIni sangat bagus, sekali lagi.';

/** The red lines come from the font's `calt` rules (scripts/mubazir-font), not from script. */
@Component({ tag: 'pamer-mubazir', styleUrl: 'pamer-mubazir.css', scoped: true })
export class PamerMubazir {
  @State() private on = true;

  render() {
    return [
      <textarea class={{ off: !this.on }} aria-label="Teks yang dicek" spellcheck={false} rows={4}>
        {SAMPLE}
      </textarea>,
      <label>
        <input type="checkbox" checked={this.on} onChange={e => (this.on = (e.target as HTMLInputElement).checked)} />{' '}
        Garisin kata mubazir
      </label>,
    ];
  }
}
