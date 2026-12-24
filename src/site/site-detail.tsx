import { Component, Element, h, Host, Prop, State } from '@stencil/core';
import { type Api, type ApiProp, type Demo, slugOf } from './demo';
import { initialOf, type Knob, knobFor, parseValue, sampleOf, type Value } from './knobs';

const ORIGIN = 'https://tactile.hello-khairiabil.workers.dev';
const INSTALL = `<link rel="stylesheet" href="${ORIGIN}/build/tactile.css" />
<script type="module" src="${ORIGIN}/build/tactile.esm.js"></script>`;

type Target = HTMLElement & Record<string, Value> & { componentOnReady?(): Promise<unknown> };

let apis: Promise<Record<string, Api>> | undefined;
const loadApis = (): Promise<Record<string, Api>> =>
  (apis ??= fetch('/api.json').then(response => {
    if (!response.ok) throw new Error(`api.json: ${response.status}`);
    return response.json();
  }));

/** Unions the way they were written, everything else as TypeScript names it, with the unit of a number. */
const typeOf = ({ type, values, unit }: ApiProp) => {
  const literals = values.filter(v => v.value !== undefined);
  return literals.length > 1 && literals.length === values.length ? literals.map(v => `'${v.value}'`).join(' | ') : unit ? `${type} (${unit})` : type;
};

@Component({ tag: 'site-detail', shadow: false })
export class SiteDetail {
  @Element() el!: HTMLElement;
  @Prop() demo!: Demo;

  @State() api?: Api;
  @State() values: Record<string, Value> = {};
  @State() copied = false;

  private initial: Record<string, Value> = {};
  private target?: Target;
  private helpers: [tag: string, api: Api][] = [];
  private copyTimer = 0;
  private sync = () => {
    const now = Object.fromEntries(Object.keys(this.initial).map(name => [name, this.target![name] ?? '']));
    if (Object.keys(now).some(name => now[name] !== this.values[name])) this.values = now;
  };
  private follow = new MutationObserver(this.sync);

  async componentDidLoad() {
    const apis = await loadApis();
    const api = apis[this.demo.tag];
    this.helpers = api.helpers.map(tag => [tag, apis[tag]]);
    this.target = this.el.querySelector<Target>(`site-stage ${this.demo.tag}`) ?? undefined;
    await this.target?.componentOnReady?.();
    const knobs = api.props.filter(prop => knobFor(prop));
    this.initial = Object.fromEntries(knobs.map(prop => [prop.name, initialOf(prop, this.demo.html, this.demo.tag)]));
    this.values = { ...this.initial };
    this.api = api;
    const query = new URLSearchParams(location.search);
    for (const prop of knobs) if (query.has(prop.name)) this.set(prop.name, parseValue(query.get(prop.name)!, prop));
    // Playing with the component itself moves its controls too.
    this.follow.observe(this.target!, { attributes: true });
    this.target!.addEventListener('tacChange', this.sync); // typed text is not written to an attribute
  }

  disconnectedCallback() {
    this.follow.disconnect();
    clearTimeout(this.copyTimer);
  }

  private set(name: string, value: Value) {
    this.values = { ...this.values, [name]: value };
    if (this.target) (this.target as Record<string, Value>)[name] = value;
    // The address follows along, so a link shows someone else exactly this.
    const changed = Object.entries(this.values).filter(([key, v]) => v !== this.initial[key]);
    const query = new URLSearchParams(changed.map(([key, v]) => [key, String(v)])).toString();
    history.replaceState(history.state, '', query ? `?${query}` : location.pathname);
  }

  private get sample() {
    const changes = (this.api?.props ?? []).flatMap(({ name, attr, type }) =>
      attr && name in this.values ? [{ attr, value: this.values[name], initial: this.initial[name], optional: type.includes('undefined') }] : [],
    );
    return sampleOf(this.demo.html, this.demo.tag, changes).replaceAll('src="/', `src="${ORIGIN}/`);
  }

  private copy = async () => {
    try {
      await navigator.clipboard.writeText(`${INSTALL}\n\n${this.sample}\n`);
    } catch {
      getSelection()!.selectAllChildren(this.el.querySelector('pre code')!); // not allowed here, so leave the last step to them
      return;
    }
    this.copied = true;
    clearTimeout(this.copyTimer);
    this.copyTimer = window.setTimeout(() => (this.copied = false), 1600);
  };

  private renderKnob(knob: Knob) {
    const { name } = knob.prop;
    const value = this.values[name];
    const onTacChange = (event: CustomEvent<Value>) => this.set(name, event.detail);
    switch (knob.kind) {
      case 'choice':
        return <tac-segmented lang="en" label={name} options={knob.options} value={String(value)} onTacChange={onTacChange} />;
      case 'switch':
        return <tac-toggle lang="en" label={name} checked={value === true} onTacChange={onTacChange} />;
      case 'range':
        return (
          <tac-slider lang="en" label={name} min={knob.min} max={knob.max} step={knob.step} unit={knob.prop.unit ?? ''} value={Number(value)} onTacChange={onTacChange} />
        );
      case 'text':
        return <tac-input label={name} value={String(value)} onTacChange={onTacChange} />;
    }
  }

  /** Comments in the code mark names with backticks. */
  private renderDocs(docs: string) {
    return docs.split('`').map((part, i) => (i % 2 ? <code>{part}</code> : part));
  }

  private renderList(title: string, rows: { name: string; type: string; docs: string; default?: string }[]) {
    if (!rows.length) return null;
    return [
      <h3>{title}</h3>,
      <dl class="api">
        {rows.map(row => (
          <div>
            <dt>
              <code lang="en">{row.name}</code>
            </dt>
            <dd>
              {this.renderDocs(row.docs)}
              <code class="type" lang="en">{row.type}</code>
              {row.default && row.default !== "''" && <span class="default">Default: {row.default.replaceAll("'", '')}</span>}
            </dd>
          </div>
        ))}
      </dl>,
    ];
  }

  private renderApi(title: string, api: Api) {
    return (
      <section>
        <h2>{title}</h2>
        {this.renderList('Props', api.props.map(p => ({ name: p.attr ?? p.name, type: typeOf(p), docs: p.docs, default: p.default })))}
        {this.renderList('Events', api.events.map(e => ({ name: e.name, type: `CustomEvent<${e.detail}>`, docs: e.docs })))}
        {this.renderList('Methods', api.methods.map(m => ({ name: m.name, type: m.signature, docs: m.docs })))}
        {this.renderList('Slots', api.slots.map(s => ({ name: s.name || 'default', type: 'slot', docs: s.docs })))}
        {this.renderList('CSS variables', api.styles.map(s => ({ name: s.name, type: 'CSS variable', docs: s.docs })))}
      </section>
    );
  }

  render() {
    const { demo, api } = this;
    const knobs = (api?.props ?? []).flatMap(p => knobFor(p) ?? []);
    return (
      <Host>
        <h1 tabindex="-1">{demo.name}</h1>
        <p class="lead">{demo.summary}</p>

        <div class={{ bench: true, roomy: demo.width === 'wide' }}>
          <div class="place">
            <site-stage demo={demo} data-slug={slugOf(demo)} />
          </div>
          {knobs.length > 0 && (
            <form class="knobs" aria-label="Pengaturan" onSubmit={e => e.preventDefault()} translate="no">
              {knobs.map(knob => this.renderKnob(knob))}
            </form>
          )}
        </div>

        <site-toc />

        <section>
          <h2>Kenapa dibuat begini</h2>
          <div class="notes">
            {demo.notes.map(note => (
              <div>
                <h3>{note.title}</h3>
                <p>{note.text}</p>
              </div>
            ))}
          </div>
        </section>

        <site-guide tag={demo.tag} />

        <section>
          <h2>Kode</h2>
          <p>Tempel di file HTML mana pun. Atributnya ikut berubah sesuai pengaturan di atas.</p>
          <pre tabindex="0" role="region" aria-label="Contoh kode" translate="no">
            <code lang="en">
              <span class="install">{INSTALL}</span>
              {`\n\n${this.sample}`}
            </code>
          </pre>
          <tac-button variant="secondary" onClick={this.copy}>
            <tac-icon name={this.copied ? 'check' : 'copy'} />
            {this.copied ? 'Tersalin' : 'Salin kode'}
          </tac-button>
          <span class="sr-only" role="status">
            {this.copied ? 'Kode tersalin.' : ''}
          </span>
        </section>

        {api && this.renderApi('API', api)}
        {this.helpers.map(([tag, helper]) => this.renderApi(`API ${tag}`, helper))}
      </Host>
    );
  }
}
