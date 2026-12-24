// Temporary: opens a page and goes back quickly, on fresh pages, and prints what happened when the result is wrong.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.cwd() + '/package.json')('@playwright/test');
const [rate = 1, pages = 2, rounds = 12] = process.argv.slice(2).map(Number);
const b = await chromium.launch();
let runs = 0; const wrong = [];
await Promise.all(Array.from({ length: pages }, async () => {
  for (let r = 0; r < rounds; r++) {
    const c = await b.newContext({ viewport: { width: 360, height: 640 } });
    const p = await c.newPage();
    const errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.addInitScript(() => {
      const log = (window.__log = []);
      const t0 = performance.now();
      const note = what => log.push(`${Math.round(performance.now() - t0)} ${what}`);
      let n = 0;
      const start = document.startViewTransition;
      document.startViewTransition = function (cb) {
        const id = ++n; note(`T${id} start`);
        const t = start.call(document, () => { note(`T${id} swap`); const r = cb(); note(`T${id} swapped`); return r; });
        t.updateCallbackDone.then(() => note(`T${id} done`), e => note(`T${id} done rejected ${e}`));
        t.ready.then(() => note(`T${id} ready`), e => note(`T${id} ready rejected ${e.message}`));
        t.finished.then(() => note(`T${id} finished`), e => note(`T${id} finished rejected ${e}`));
        return t;
      };
      const push = history.pushState;
      history.pushState = function (...a) { note(`push ${a[2]}`); return push.apply(history, a); };
      addEventListener('popstate', () => note(`popstate ${location.pathname}`), true);
      new MutationObserver(list => {
        for (const m of list) {
          if (m.type === 'attributes' && m.target.dataset?.view !== undefined) note(`${m.target.dataset.view || 'home'} hidden=${m.target.hidden} class="${m.target.className}"`);
          for (const x of m.addedNodes) if (x.dataset?.view !== undefined) note(`+${x.dataset.view || 'home'}`);
          for (const x of m.removedNodes) if (x.dataset?.view !== undefined) note(`-${x.dataset.view || 'home'}`);
        }
      }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'class'] });
    });
    const cdp = await c.newCDPSession(p);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    await p.goto('http://127.0.0.1:4173/');
    await p.locator('tac-toggle.hydrated').first().waitFor();
    for (const wait of [0, 5, 10, 20, 40]) {
      runs++;
      await p.evaluate(async ms => {
        window.__log.length = 0;
        document.querySelector('.about a[href="/toggle"]').click();
        await new Promise(res => setTimeout(res, ms));
        history.back();
        await new Promise(res => setTimeout(res, 400));
      }, wait);
      const ok = await p.waitForFunction(() => { const h = [...document.querySelectorAll('h1')].filter(x => x.checkVisibility({ visibilityProperty: true })); return h.length === 1 && h[0].textContent.startsWith('Yang'); }, null, { timeout: 5000 }).then(() => true, () => false);
      if (!ok) {
        wrong.push({ wait, r, errors, ...(await p.evaluate(() => ({ path: location.pathname, views: [...document.querySelectorAll('[data-view]')].map(v => `${v.dataset.view || 'home'} hidden=${v.hidden} class="${v.className}"`), log: window.__log }))) });
        break;
      }
    }
    await c.close();
  }
}));
console.log(`RESULT x${rate}: ${runs} runs, ${wrong.length} wrong ${JSON.stringify(wrong.slice(0, 2), null, 1)}`);
await b.close();
