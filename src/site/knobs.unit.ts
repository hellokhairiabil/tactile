import { describe, expect, test } from 'vitest';
import type { ApiProp } from './demo';
import { initialOf, knobFor, parseValue, sampleOf } from './knobs';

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

test('controls start from the markup, then from the default in the code', () => {
  const size = prop([{ type: 'string', value: 'sm' }, { type: 'string', value: 'md' }], { attr: 'size', default: "'md'" });
  const open = prop([{ type: 'boolean' }], { attr: 'open', default: 'false' });
  const gap = prop([{ type: 'number' }], { attr: 'gap', default: '12', min: '0', max: '32' });
  expect(initialOf(size, '<tac-x></tac-x>', 'tac-x')).toBe('md');
  expect(initialOf(size, '<b></b><tac-x size="sm" open></tac-x>', 'tac-x')).toBe('sm');
  expect(initialOf(open, '<tac-x size="sm" open></tac-x>', 'tac-x')).toBe(true);
  expect(initialOf(open, '<tac-x></tac-x>', 'tac-x')).toBe(false);
  expect(initialOf(gap, '<tac-x gap="8"></tac-x>', 'tac-x')).toBe(8);
  expect(parseValue('24', gap)).toBe(24);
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

  test('switching off something the demo has on takes it out, unless off is a state of its own', () => {
    expect(sampleOf('<tac-x required></tac-x>', 'tac-x', [change('required', false, true)])).toBe('<tac-x></tac-x>');
    expect(sampleOf('<tac-x pressed></tac-x>', 'tac-x', [{ ...change('pressed', false, true), optional: true }])).toBe('<tac-x pressed="false"></tac-x>');
  });

  test('leaves out what only serves the stage', () => {
    expect(sampleOf('<tac-x></tac-x>\n<label data-demo>Gagal</label>', 'tac-x', [])).toBe('<tac-x></tac-x>');
  });

  test('quotes in text do not break the markup', () => {
    expect(sampleOf('<tac-x></tac-x>', 'tac-x', [change('label', 'a "b"', '')])).toBe('<tac-x label="a &quot;b&quot;"></tac-x>');
  });
});
