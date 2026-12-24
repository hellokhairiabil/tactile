import { describe, expect, test } from 'vitest';
import type { ApiProp } from './demo';
import { knobFor, sampleOf } from './knobs';

const prop = (values: ApiProp['values'], more: Partial<ApiProp> = {}): ApiProp => ({ name: 'x', attr: 'x', type: '', docs: '', values, ...more });

describe('knobFor', () => {
  test('picks the control from the type', () => {
    expect(knobFor(prop([{ type: 'boolean' }]))?.kind).toBe('switch');
    expect(knobFor(prop([{ type: 'string', value: 'sm' }, { type: 'string', value: 'lg' }]))).toMatchObject({ kind: 'choice', options: ['sm', 'lg'] });
    expect(knobFor(prop([{ type: 'number' }], { min: '0', max: '48' }))).toMatchObject({ kind: 'range', min: 0, max: 48, step: 1 });
    expect(knobFor(prop([{ type: 'string' }, { type: 'undefined' }]))?.kind).toBe('text');
  });

  test('leaves functions, objects and unbounded numbers alone', () => {
    expect(knobFor(prop([{ type: '(value: boolean) => Promise<void>' }]))).toBeUndefined();
    expect(knobFor(prop([{ type: 'number' }]))).toBeUndefined();
  });
});

describe('sampleOf', () => {
  const change = (attr: string, value: string | number | boolean, initial: string | number | boolean) => ({ attr, value, initial });

  test('writes only what changed', () => {
    const html = '<tac-button size="md">Simpan</tac-button>';
    expect(sampleOf(html, 'tac-button', [change('size', 'lg', 'md'), change('busy', true, false), change('variant', 'primary', 'primary')])).toBe(
      '<tac-button size="lg" busy>Simpan</tac-button>',
    );
  });

  test('switching off something that is on by default is written down', () => {
    expect(sampleOf('<tac-x></tac-x>', 'tac-x', [change('loop', false, true)])).toBe('<tac-x loop="false"></tac-x>');
  });

  test('leaves out what only serves the stage', () => {
    expect(sampleOf('<tac-x></tac-x>\n<label data-demo>Gagal</label>', 'tac-x', [])).toBe('<tac-x></tac-x>');
  });

  test('quotes in text do not break the markup', () => {
    expect(sampleOf('<tac-x></tac-x>', 'tac-x', [change('label', 'a "b"', '')])).toBe('<tac-x label="a &quot;b&quot;"></tac-x>');
  });
});
