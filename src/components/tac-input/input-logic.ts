const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface Problem {
  flag: 'valueMissing' | 'typeMismatch';
  message: string;
}

/** What is wrong with a value by itself, if anything. */
export function problemWith(value: string, type: string, required: boolean): Problem | undefined {
  if (!value.trim()) return required ? { flag: 'valueMissing', message: 'Bagian ini perlu diisi.' } : undefined;
  if (type === 'email' && !EMAIL.test(value.trim())) {
    return { flag: 'typeMismatch', message: 'Alamat email belum lengkap. Contohnya nama@contoh.id.' };
  }
  return undefined;
}
