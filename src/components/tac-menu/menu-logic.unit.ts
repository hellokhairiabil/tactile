import { describe, expect, it } from 'vitest';
import { matchTyped } from './menu-logic';

const labels = ['Ubah nama', 'Salin link', 'Bagikan', 'Simpan offline', 'Hapus'];

describe('matchTyped', () => {
  it('jumps to the next item with that first letter, and wraps', () => {
    expect(matchTyped(labels, 's', -1)).toBe(1);
    expect(matchTyped(labels, 's', 1)).toBe(3);
    expect(matchTyped(labels, 's', 3)).toBe(1);
    expect(matchTyped(labels, 'ss', 1)).toBe(3);
  });
  it('narrows down with more letters, staying put while it still matches', () => {
    expect(matchTyped(labels, 'si', 1)).toBe(3);
    expect(matchTyped(labels, 'sa', 1)).toBe(1);
  });
  it('says when nothing matches', () => {
    expect(matchTyped(labels, 'z', 0)).toBe(-1);
  });
});
