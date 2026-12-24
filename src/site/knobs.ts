import type { ApiProp } from './demo';

export type Value = string | number | boolean;

export type Knob =
  | { kind: 'switch'; prop: ApiProp }
  | { kind: 'choice'; prop: ApiProp; options: string[] }
  | { kind: 'range'; prop: ApiProp; min: number; max: number; step: number }
  | { kind: 'text'; prop: ApiProp };

/** Which control suits a prop, going by its type. Undefined when it can't be edited by hand, like a function. */
export function knobFor(prop: ApiProp): Knob | undefined {
  if (prop.name === 'name') return undefined; // only matters inside a form
  const values = prop.values.filter(({ type }) => type !== 'undefined' && type !== 'null');
  const all = (type: string) => values.length > 0 && values.every(v => v.type === type);
  if (all('boolean')) return { kind: 'switch', prop };
  if (all('number') && prop.min && prop.max) {
    return { kind: 'range', prop, min: Number(prop.min), max: Number(prop.max), step: Number(prop.step ?? 1) };
  }
  if (!all('string')) return undefined;
  const options = values.flatMap(({ value }) => (value === undefined ? [] : [value]));
  return options.length ? { kind: 'choice', prop, options } : { kind: 'text', prop };
}

/** The value a prop starts with in the demo: what the markup says, or else the default in the code. */
export function initialOf(prop: ApiProp, html: string, tag: string): Value {
  const [, attrs = ''] = new RegExp(`<${tag}((?:\\s[^>]*)?)>`).exec(html) ?? [];
  const [found, , text] = new RegExp(`\\s${prop.attr}(="([^"]*)")?(?=\\s|$)`).exec(attrs) ?? [];
  const written = found === undefined ? undefined : (text ?? 'true');
  return parseValue(written ?? prop.default?.replace(/^(['"])(.*)\1$/, '$2') ?? '', prop);
}

/** Text from an attribute, the address bar or the docs, as the type the prop expects. */
export function parseValue(text: string, prop: ApiProp): Value {
  const kind = knobFor(prop)?.kind;
  return kind === 'switch' ? text === 'true' : kind === 'range' ? Number(text) || 0 : text;
}

const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;');

/**
 * The demo markup with the visitor's changes written into the first `tag`.
 * Lines with a `data-demo` element only serve the stage, so they are left out.
 * A boolean goes off by leaving it out, unless off means something else than not filled in, or the code has it on.
 */
export function sampleOf(html: string, tag: string, changes: { attr: string; value: Value; initial: Value; optional?: boolean }[]): string {
  const lines = html.split('\n').filter(line => !line.includes('data-demo'));
  return lines.join('\n').replace(new RegExp(`<${tag}((?:\\s[^>]*)?)>`), (_, attrs: string) => {
    for (const { attr, value, initial, optional } of changes) {
      if (value === initial) continue;
      const written = attrs;
      attrs = attrs.replace(new RegExp(`\\s${attr}(="[^"]*")?(?=\\s|$)`), '');
      if (value === true) attrs += ` ${attr}`;
      else if (value !== false) attrs += ` ${attr}="${escape(String(value))}"`;
      else if (optional || written === attrs) attrs += ` ${attr}="false"`;
    }
    return `<${tag}${attrs}>`;
  });
}
