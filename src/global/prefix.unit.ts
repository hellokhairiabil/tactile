import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// iPhones before iOS 27.3 only know the prefixed name. Without it, holding or dragging a control selects its text.
test('user-select always comes with its -webkit- twin', () => {
  const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter(file => /(\.css|\.demo\.ts)$/.test(file));
  const missing = files.filter(file => {
    const code = readFileSync(`src/${file}`, 'utf8');
    return code.match(/(?<!-)user-select/g)?.length !== code.match(/-webkit-user-select/g)?.length;
  });
  expect(missing).toEqual([]);
});
