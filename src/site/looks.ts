/** Every element matches this, with the weight of the pseudo-class it stands in for. */
const ALWAYS = ':not(.never)';
const FOCUSABLE = ':is(a, button, input, select, textarea, [tabindex])';

/**
 * Shows one component as if it were hovered or focused. It repeats the component's own rules for that state without the
 * condition, so the picture can never differ from the real thing.
 */
export function force(el: HTMLElement, state: 'hover' | 'focus-visible'): void {
  const root = el.shadowRoot!;
  const repeat = (rules: CSSRuleList): string =>
    Array.from(rules, rule => {
      if (rule instanceof CSSMediaRule) {
        const inside = repeat(rule.cssRules);
        return rule.conditionText.includes('hover') ? inside : `@media ${rule.conditionText} { ${inside} }`;
      }
      if (rule instanceof CSSLayerBlockRule) return `@layer ${rule.name} { ${repeat(rule.cssRules)} }`;
      if (!(rule instanceof CSSStyleRule) || !rule.selectorText.includes(`:${state}`)) return '';
      return rule.cssText.replaceAll(`:${state}`, state === 'hover' ? ALWAYS : FOCUSABLE);
    }).join('');
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(root.adoptedStyleSheets.map(({ cssRules }) => repeat(cssRules)).join(''));
  root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
}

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
