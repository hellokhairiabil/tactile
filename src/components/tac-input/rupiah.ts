const MAX_DIGITS = 15; // beyond this a number loses precision

const onlyDigits = (text: string): string => text.replace(/\D/g, '');

export interface Masked {
  /** With thousands separators, without the "Rp". */
  text: string;
  caret: number;
}

/**
 * Turns whatever is in the field into "1.500.000" and keeps the caret between the same two digits.
 * A pasted amount may carry "Rp" and cents, which are dropped.
 */
export function formatRupiah(input: string, caret: number = input.length): Masked {
  const whole = input.replace(/,(\d{1,2}|-)?\s*$/, '').replace(/(,\d{3})\.\d{2}\s*$/, '$1');
  let digits = onlyDigits(whole);
  let before = onlyDigits(whole.slice(0, caret)).length;

  const zeros = digits.length - digits.replace(/^0+(?=\d)/, '').length;
  digits = digits.slice(zeros, zeros + MAX_DIGITS);
  before = Math.min(digits.length, Math.max(0, before - zeros));

  const text = digits.replace(/\B(?=(\d{3})+$)/g, '.');
  let at = 0;
  for (let seen = 0; seen < before; at++) if (text[at] !== '.') seen++;
  return { text, caret: at };
}

/** The plain digits, which is what the form sends. */
export const digitsOf = (input: string): string => onlyDigits(formatRupiah(input).text);

/**
 * Backspace or Delete next to a separator only removes the separator, which would come straight back.
 * Takes the digit on the far side of it too.
 */
export function eraseThroughSeparator(previous: string, input: string, caret: number, forward: boolean): Masked {
  if (onlyDigits(input) !== previous) return { text: input, caret };
  const at = forward ? caret : caret - 1;
  if (at < 0 || at >= input.length) return { text: input, caret };
  return { text: input.slice(0, at) + input.slice(at + 1), caret: at };
}
