import { describe, expect, it } from 'vitest';
import { digitsOf, eraseThroughSeparator, formatRupiah } from './rupiah';

/** "1.0|00" reads as text with the caret at the bar. */
const at = (marked: string) => [marked.replace('|', ''), marked.indexOf('|')] as const;
const show = ({ text, caret }: { text: string; caret: number }) => `${text.slice(0, caret)}|${text.slice(caret)}`;
const type = (marked: string) => show(formatRupiah(...at(marked)));

describe('formatRupiah', () => {
  it('adds separators while typing', () => {
    expect(type('1|')).toBe('1|');
    expect(type('1000|')).toBe('1.000|');
    expect(type('1000000|')).toBe('1.000.000|');
  });
  it('keeps the caret between the same digits', () => {
    expect(type('19|.000')).toBe('19|.000');
    expect(type('12|34.567')).toBe('1.2|34.567');
    expect(type('|1000')).toBe('|1.000');
  });
  it('moves the caret along when a digit is typed in the middle', () => {
    expect(type('19|.000.000')).toBe('19|.000.000');
    expect(type('1.5|000')).toBe('15|.000');
  });
  it('cleans up a pasted amount', () => {
    expect(type('Rp 1.500.000,00|')).toBe('1.500.000|');
    expect(type('Rp1.500.000,-|')).toBe('1.500.000|');
    expect(type('IDR 1,500,000.00|')).toBe('1.500.000|');
    expect(type('1,500,000|')).toBe('1.500.000|');
  });
  it('drops leading zeros but keeps a lone zero', () => {
    expect(type('0|')).toBe('0|');
    expect(type('007|')).toBe('7|');
    expect(type('0|.000')).toBe('|0');
  });
  it('empties when there are no digits', () => {
    expect(type('Rp |')).toBe('|');
  });
  it('stops at a length that stays exact', () => {
    expect(digitsOf('9'.repeat(20))).toHaveLength(15);
  });
});

describe('deleting next to a separator', () => {
  const erase = (previous: string, marked: string, forward = false) =>
    show(formatRupiah(...(Object.values(eraseThroughSeparator(previous, ...at(marked), forward)) as [string, number])));

  it('Backspace takes the digit before it', () => {
    expect(erase('1000', '1|000')).toBe('|0');
    expect(erase('12345', '12|345')).toBe('1|.345');
  });
  it('Delete takes the digit after it', () => {
    expect(erase('12345', '12|345', true)).toBe('1.2|45');
  });
  it('leaves a normal deletion alone', () => {
    expect(erase('1234', '12|3')).toBe('12|3');
  });
});
