export const groups = ['Kontrol', 'Icon', 'Overlay', 'Data', 'Layout', 'Form'] as const;

/** One component as the playground shows it. Lives next to the component, in `<tag>.demo.ts`. */
export interface Demo {
  tag: string;
  name: string;
  group: (typeof groups)[number];
  /** One short sentence about what it does for the person using it. */
  summary: string;
  /** Goes on the stage as is, and into the code sample. No ids: several demos share one page. */
  html: string;
  /** Pictures that `html` mentions by file name, and what the stage shows instead. */
  files?: Record<string, string>;
  /** Wires up what markup can't. Return a function to undo timers and outside listeners. */
  setup?(stage: HTMLElement): void | (() => void);
  /** Two to four reasons behind the behaviour, one idea each. */
  notes: { title: string; text: string }[];
  /** Let it fill the width of the stage, the way a form field would. */
  fill?: true;
  /** How much room it needs on the home page. */
  width?: 'wide' | 'full';
}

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
