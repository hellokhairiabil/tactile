import { test as base } from '@playwright/test';

/** For playing with one component: a page without the reference pictures, which show the same component many more times. */
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(() => customElements.define('site-guide', class extends HTMLElement {}));
    await use(page);
  },
});
export { expect, type Locator, type Page } from '@playwright/test';
