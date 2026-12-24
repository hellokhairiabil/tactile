import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { type Demo, slugOf } from '../src/site/demo';
import { demos } from '../src/site/registry';

// One sweep over every component. New ones join by themselves, so their own tests only cover what is special.

const MOVING = /^(transform|translate|scale|rotate|width|height|block-?size|inline-?size|inset|left|right|top|bottom|margin|padding|gridTemplate|grid-template|offset|clip|d$|strokeDash|stroke-dash|--)/i;

async function open(page: Page, demo: Demo) {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => message.type() === 'error' && errors.push(message.text()));
  await page.goto(`/${slugOf(demo)}`);
  await page.locator(`site-stage ${demo.tag}.hydrated`).first().waitFor({ state: 'attached' });
  await page.locator('.api').first().waitFor();
  return errors;
}

/** Opens whatever the first button of the demo opens. */
async function play(page: Page) {
  const button = page.locator('site-stage tac-button').first();
  if (await button.count()) await button.click();
}

for (const demo of demos) {
  test.describe(demo.name, () => {
    test('has no errors or accessibility problems, in light and dark', async ({ page }) => {
      const errors = await open(page, demo);
      await play(page);
      await page.waitForTimeout(700);
      for (const colorScheme of ['light', 'dark'] as const) {
        await page.emulateMedia({ colorScheme });
        // Again while colours are still changing: axe reads half-faded text as low contrast. A real problem stays.
        await expect(async () => {
          const { violations } = await new AxeBuilder({ page }).analyze();
          expect(violations.map(v => `${colorScheme}: ${v.id} ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)).toEqual([]);
        }).toPass({ intervals: [400], timeout: 6000 });
      }
      expect(errors).toEqual([]);
    });

    test('text at 200% still fits a 360px screen, and every control is 44px to a finger', async ({ page }) => {
      await open(page, demo);
      await page.addStyleTag({ content: 'site-tools { display: none !important }' });
      const missed = await page.locator('site-stage').evaluate(async stage => {
        const selector = 'a[href], button, input, select, textarea, summary, [role=button], [role=switch], [role=tab], [role=slider], [role=checkbox], [role=radio], [role=menuitem], [role=option]';
        const all: HTMLElement[] = [];
        const visit = (node: ParentNode) => {
          for (const el of node.querySelectorAll<HTMLElement>('*')) {
            if (el.matches(selector) && !el.matches(':disabled, [aria-disabled=true]') && !el.closest('[inert]') && el.checkVisibility()) all.push(el);
            if (el.shadowRoot) visit(el.shadowRoot);
          }
        };
        visit(stage);
        const contains = (el: Node, inner?: Node) => {
          for (let node: Node | null | undefined = inner; node; node = node.parentNode ?? (node as ShadowRoot).host) if (node === el) return true;
          return false;
        };
        // Would a finger at this point land on the control? Checked level by level, from the page into each shadow root.
        const lands = (el: Element, x: number, y: number) => {
          for (let node: Element | undefined = el; node; ) {
            const root = node.getRootNode() as Document | ShadowRoot;
            const host: Element | undefined = root instanceof ShadowRoot ? root.host : undefined;
            const top = root.elementsFromPoint(x, y).find(hit => hit !== host); // the host stands for its slotted text
            if (!contains(node, top)) return false; // looks through shadow roots, because Safari answers with the element inside
            node = host;
          }
          return true;
        };
        const problems: string[] = [];
        for (const control of all) {
          const el = control.closest('label') ?? control;
          el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
          await new Promise(requestAnimationFrame);
          const { x, y, width, height } = el.getBoundingClientRect();
          if (!width || !height) continue;
          const [cx, cy] = [x + width / 2, y + height / 2];
          const off = [[0, -21], [0, 21], [-21, 0], [21, 0]].filter(([dx, dy]) => !lands(el, cx + dx, cy + dy));
          if (off.length) problems.push(`${control.outerHTML.slice(0, 90)} misses at ${off.join(' | ')}`);
        }
        return problems;
      });
      expect(missed).toEqual([]);

      await page.evaluate(() => (document.documentElement.style.fontSize = '200%'));
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    });

    test('moves nothing with reduced motion', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await open(page, demo);
      const watching = page.evaluate(async () => {
        const seen = new Set<string>();
        const roots = (node: Document | ShadowRoot): (Document | ShadowRoot)[] => [
          node,
          ...[...node.querySelectorAll('site-stage *')].concat(node instanceof ShadowRoot ? [...node.querySelectorAll('*')] : []).flatMap(el => (el.shadowRoot ? roots(el.shadowRoot) : [])),
        ];
        for (const end = performance.now() + 900; performance.now() < end; ) {
          for (const animation of new Set(roots(document).flatMap(root => root.getAnimations()))) {
            const effect = animation.effect as KeyframeEffect;
            if (!Number(effect.getTiming().duration)) continue;
            for (const frame of effect.getKeyframes()) {
              for (const key of Object.keys(frame)) if (!['offset', 'computedOffset', 'easing', 'composite'].includes(key)) seen.add(key);
            }
          }
          await new Promise(requestAnimationFrame);
        }
        return [...seen];
      });
      await play(page);
      await page.locator('site-stage').first().hover();
      expect((await watching).filter(property => MOVING.test(property))).toEqual([]);
    });
  });
}
