export type Row = Record<string, string | number>;

export interface Column {
  key: string;
  label: string;
  align?: 'start' | 'end';
  sortable?: boolean;
  format?: (value: string | number) => string;
}

const collator = new Intl.Collator('id', { numeric: true });

/** `"harga"` is ascending on that key, `"-harga"` descending, `""` the order the rows came in. */
const sortKey = (sort: string): string => sort.replace(/^-/, '');

export const directionOf = (sort: string, key: string): 'ascending' | 'descending' | 'none' =>
  sortKey(sort) !== key ? 'none' : sort.startsWith('-') ? 'descending' : 'ascending';

/** What tapping the header of `key` leads to: ascending, descending, original order. */
export function nextSort(sort: string, key: string): string {
  const direction = directionOf(sort, key);
  return direction === 'none' ? key : direction === 'ascending' ? `-${key}` : '';
}

const compare = (a: string | number = '', b: string | number = ''): number =>
  typeof a === 'number' && typeof b === 'number' ? a - b : collator.compare(String(a), String(b));

/** A new array. Equal rows keep their original order in both directions. */
export function sortRows(rows: readonly Row[], sort: string): Row[] {
  const key = sortKey(sort);
  const sign = sort.startsWith('-') ? -1 : 1;
  return key ? [...rows].sort((a, b) => sign * compare(a[key], b[key])) : [...rows];
}
