import { expect, it } from 'vitest';
import { problemWith } from './input-logic';

it('asks for a required value only', () => {
  expect(problemWith('  ', 'text', true)?.flag).toBe('valueMissing');
  expect(problemWith('', 'text', false)).toBeUndefined();
});

it('checks the shape of an email once there is one', () => {
  expect(problemWith('', 'email', false)).toBeUndefined();
  expect(problemWith('sari@', 'email', false)?.flag).toBe('typeMismatch');
  expect(problemWith('sari@contoh', 'email', false)?.flag).toBe('typeMismatch');
  expect(problemWith(' sari@contoh.id ', 'email', true)).toBeUndefined();
});
