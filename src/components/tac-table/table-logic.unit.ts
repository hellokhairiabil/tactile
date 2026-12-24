import { expect, test } from 'vitest';
import { directionOf, nextSort, sortRows } from './table-logic';

const rows = [
  { nama: 'Meja 10', harga: 9000 },
  { nama: 'meja 2', harga: 18000 },
  { nama: 'Ember', harga: 9000 },
];
const names = (sort: string) => sortRows(rows, sort).map(row => row.nama);

test('tapping goes ascending, descending, then back', () => {
  expect(nextSort('', 'harga')).toBe('harga');
  expect(nextSort('harga', 'harga')).toBe('-harga');
  expect(nextSort('-harga', 'harga')).toBe('');
  expect(nextSort('-harga', 'nama')).toBe('nama');
  expect(directionOf('-harga', 'nama')).toBe('none');
});

test('numbers sort as numbers and ties keep their order both ways', () => {
  expect(names('harga')).toEqual(['Meja 10', 'Ember', 'meja 2']);
  expect(names('-harga')).toEqual(['meja 2', 'Meja 10', 'Ember']);
});

test('text ignores case and reads digits as a number', () => {
  expect(names('nama')).toEqual(['Ember', 'meja 2', 'Meja 10']);
});

test('no sort gives the original order without touching the input', () => {
  expect(names('')).toEqual(['Meja 10', 'meja 2', 'Ember']);
  sortRows(rows, 'harga');
  expect(rows[1].nama).toBe('meja 2');
});
