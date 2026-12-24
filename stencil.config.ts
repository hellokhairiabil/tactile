import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import type { Config } from '@stencil/core';
import type { JsonDocs } from '@stencil/core/internal';

const versionOf = (file: string) => JSON.parse(readFileSync(file, 'utf8')).version;

// The playground builds its controls and API lists from this, so they can't drift from the code.
const api = ({ components }: JsonDocs) =>
  Object.fromEntries(
    components
      .filter(({ tag }) => tag.startsWith('tac-'))
      .map(({ tag, props, events, methods, slots }) => [
        tag,
        {
          props: props.map(p => ({
            name: p.name,
            attr: p.attr,
            type: p.type,
            docs: p.docs,
            default: p.default,
            values: p.values,
            ...Object.fromEntries(p.docsTags.filter(t => ['min', 'max', 'step', 'unit'].includes(t.name)).map(t => [t.name, t.text])),
          })),
          events: events.map(e => ({ name: e.event, detail: e.detail, docs: e.docs })),
          methods: methods.map(m => ({ name: m.name, signature: m.signature, docs: m.docs })),
          slots: slots.map(s => ({ name: s.name, docs: s.docs })),
        },
      ]),
  );

export const config: Config = {
  namespace: 'tactile',
  globalStyle: 'src/global/tactile.css',
  env: { version: versionOf('package.json'), stencil: versionOf('node_modules/@stencil/core/package.json') },
  outputTargets: [
    { type: 'www', serviceWorker: null, copy: [{ src: 'assets' }, { src: '_headers' }] },
    {
      type: 'docs-custom',
      generator: docs => {
        mkdirSync('www', { recursive: true });
        writeFileSync('www/api.json', JSON.stringify(api(docs)));
      },
    },
  ],
};
