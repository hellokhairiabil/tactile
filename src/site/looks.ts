const passing = { hover: ['hover'], active: ['active'], focus: ['focus', 'focus-visible', 'focus-within'] };

/** Something inside the component, also when more than one element could match. */
export const inner = <T extends HTMLElement = HTMLElement>(el: Element, selector: string): T => el.shadowRoot!.querySelector<T>(selector)!;

/** The words of an element, without the icon next to them. */
export function wordsOf(el: Element): Range {
  const range = document.createRange();
  range.selectNode(Array.from(el.childNodes).find(node => node.nodeType === Node.TEXT_NODE && node.textContent!.trim())!);
  return range;
}

export const px = (value: string): number => Math.round(parseFloat(value));

/** Adds rules on top of the component's own, for a picture of what normally opens over the page or only shows for a moment. */
export function restyle(el: HTMLElement, css: string): void {
  const root = el.shadowRoot!;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
}

/**
 * Shows a component as if someone pointed at, pressed or focused a part of it. It repeats the component's own rules for
 * that state, with an attribute instead of the condition, so the picture can never differ from the real thing.
 */
export function force(el: HTMLElement, state: keyof typeof passing, part: Element = inner(el, 'button, input, textarea, [tabindex="0"]')): void {
  const names = passing[state].map(name => ({ name, as: new RegExp(`:${name}(?![-\\w])`, 'g') }));
  names.forEach(({ name }) => part.setAttribute(`data-as-${name}`, ''));
  // Pointing at a part is also pointing at everything around it. The focus ring is only for the part itself.
  for (let at = part; at !== el; ) (at = at.parentElement ?? el).setAttribute(`data-as-${names.at(-1)!.name}`, '');
  const repeat = (rules: CSSRuleList): string =>
    Array.from(rules, rule => {
      if (rule instanceof CSSMediaRule) {
        const inside = repeat(rule.cssRules);
        return rule.conditionText.includes('hover') ? inside : `@media ${rule.conditionText} { ${inside} }`;
      }
      if (rule instanceof CSSLayerBlockRule) return `@layer ${rule.name} { ${repeat(rule.cssRules)} }`;
      if (!(rule instanceof CSSStyleRule) || !names.some(({ as }) => rule.selectorText.search(as) >= 0)) return '';
      return names.reduce((css, { name, as }) => css.replace(as, `[data-as-${name}]`), rule.cssText);
    }).join('');
  restyle(el, el.shadowRoot!.adoptedStyleSheets.map(({ cssRules }) => repeat(cssRules)).join(''));
}

/** Some components render again once they know what is in them, in Safari a little later than elsewhere. */
export async function appears(el: HTMLElement, selector: string): Promise<void> {
  while (el.isConnected && !inner(el, selector)) await new Promise(requestAnimationFrame);
}

/** Makes the area that catches a finger visible. */
export const xray = (el: HTMLElement): void => el.style.setProperty('--tac-xray', '#d6006e');

const channels = (color: string) => (color.match(/[\d.]+/g) ?? []).map(Number);

const luminance = (color: string) => {
  const [r, g, b] = channels(color).map(value => {
    const share = value / 255;
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG contrast between two `rgb()` colours, from 1 to 21. */
export function contrast(one: string, other: string): number {
  const [light, dark] = [luminance(one), luminance(other)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

/** Contrast of the text in `el` with whatever it stands on, also outside its shadow root. */
export function contrastOf(el: Element): number {
  let behind: Element | null = el;
  const see = () => getComputedStyle(behind!).backgroundColor;
  while (behind && channels(see())[3] === 0) behind = behind.assignedSlot ?? behind.parentElement ?? ((behind.getRootNode() as ShadowRoot).host ?? null);
  return contrast(getComputedStyle(el).color, behind ? see() : 'rgb(255 255 255)');
}
