export const groups = ['Kontrol', 'Icon', 'Layout', 'Overlay', 'Data', 'Form'] as const;

/** One component as the playground shows it. Lives next to the component, in `<tag>.demo.ts`. */
export interface Demo {
  tag: string;
  name: string;
  group: (typeof groups)[number];
  /** One short sentence about what it does for the person using it. */
  summary: string;
  /** Goes on the stage as is, and into the code sample. No ids: several demos share one page. */
  html: string;
  /** Wires up what markup can't. Return a function to undo timers and outside listeners. */
  setup?(stage: HTMLElement): void | (() => void);
  /** Two to four reasons behind the behaviour, one idea each. */
  notes: { title: string; text: string }[];
  guide?: Guide;
  /** Let it fill the width of the stage, the way a form field would. */
  fill?: true;
  /** How much room it needs on the home page. */
  width?: 'small' | 'wide';
}

/** The reference part of a page: pictures of the real component, with everything measured from it. */
export interface Guide {
  /** Markup of the component at its most complete, and in short for where many of them stand together. */
  sample: string;
  short: string;
  anatomy: Look<{ find(el: HTMLElement): Element | Range; side: 'top' | 'bottom'; /** How far along the part it points, from 0 to 1. */ at?: number }>[];
  variants: Look[];
  states: Look[];
  sizes: Look[];
  /** In px. */
  measures: { name: string; of(el: HTMLElement): number }[];
  access: Look[];
  /** The element whose text has to be readable on its own background. */
  textOf(el: HTMLElement): Element;
}

/** One way to show the component: attributes for its markup, and what those can't do. */
export type Look<More = object> = { name: string; text: string; attrs?: string; show?(el: HTMLElement): void } & More;

export const slugOf = ({ name }: Demo): string => name.toLowerCase().replaceAll(' ', '-');

export interface ApiProp {
  name: string;
  attr?: string;
  type: string;
  docs: string;
  default?: string;
  values: { type: string; value?: string }[];
  min?: string;
  max?: string;
  step?: string;
  unit?: string;
}

export interface Api {
  /** Elements that only work inside this one, like `tac-menu-item`. */
  helpers: string[];
  props: ApiProp[];
  events: { name: string; detail: string; docs: string }[];
  methods: { name: string; signature: string; docs: string }[];
  slots: { name: string; docs: string }[];
  styles: { name: string; docs: string }[];
}
