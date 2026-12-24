/** The reference part of a page: pictures of the real component, with everything measured from it. In `<tag>.guide.ts`. */
export interface Guide {
  /** Markup of the component at its most complete. */
  sample: string;
  /** The same in short, for where many of them stand together. */
  short?: string;
  /** What markup can't do, for every picture. */
  setup?(el: HTMLElement): void | Promise<void>;
  anatomy: Part[];
  /** Looks to choose between, and what to choose by. */
  variants?: Look[];
  chooseBy?: string;
  states?: Look[];
  /** Every state is shown for each of these, from left to right. Without them, for each variant. */
  values?: Look[];
  sizes?: Look[];
  /** In px. */
  measures?: { name: string; of(el: HTMLElement): number }[];
  /** Only the ones that look different get a picture. */
  access: Look[];
  /** The element whose text has to be readable on its own background. */
  textOf?(el: HTMLElement): Element;
}

/** One way to show the component: attributes for its markup, and what those can't do. */
export interface Look {
  name: string;
  text?: string;
  attrs?: string;
  show?(el: HTMLElement): void | Promise<void>;
}

export interface Part {
  name: string;
  text: string;
  /** An element, some words in it, or anything else with a place. */
  find(el: HTMLElement): Pick<Element, 'getBoundingClientRect'>;
  /** Where its number stands. */
  side: 'top' | 'bottom' | 'left' | 'right';
  /** How far along the part the line ends, from 0 to 1. */
  at?: number;
}
