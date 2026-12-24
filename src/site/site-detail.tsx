import { Component, Element, h, Host, Prop, State } from '@stencil/core';
import type { Api, Demo } from './demo';
import { type Knob, knobFor, sampleOf, type Value } from './knobs';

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

const parse = (text: string, like: Value): Value =>
  typeof like === 'number' ? Number(text) || 0 : typeof like === 'boolean' ? text === 'true' : text;

@Component({ tag: 'site-detail', shadow: false })
export class SiteDetail {
  @Element() el!: HTMLElement;
  @Prop() demo!: Demo;

  @State() api?: Api;
  @State() values: Record<string, Value> = {};
  @State() copied = false;

  private initial: Record<string, Value> = {};
  private target?: Target;
  private copyTimer = 0;

  async componentDidLoad() {
    const api = (await loadApis())[this.demo.tag];
    this.target = this.el.querySelector<Target>(`site-stage ${this.demo.tag}`) ?? undefined;
    await this.target?.componentOnReady?.();
    this.initial = Object.fromEntries(api.props.flatMap(p => (knobFor(p) ? [[p.name, this.target?.[p.name] ?? '']] : [])));
    this.values = { ...this.initial };
    this.api = api;
    for (const [name, text] of new URLSearchParams(location.search)) {
      if (name in this.initial) this.set(name, parse(text, this.initial[name]));
    }
  }

  disconnectedCallback() {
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
    const changes = (this.api?.props ?? []).flatMap(({ name, attr }) =>
      attr && name in this.values ? [{ attr, value: this.values[name], initial: this.initial[name] }] : [],
    );
    return sampleOf(this.demo.html, this.demo.tag, changes);
  }

  private copy = async () => {
    await navigator.clipboard.writeText(`${INSTALL}\n\n${this.sample}\n`);
    this.copied = true;
    clearTimeout(this.copyTimer);
    this.copyTimer = window.setTimeout(() => (this.copied = false), 1600);
  };

  private renderKnob(knob: Knob) {
    const { name, docs } = knob.prop;
    const value = this.values[name];
    if (knob.kind === 'choice') {
      return (
        <fieldset class="knob">
          <legend title={docs}>{name}</legend>
          <div class="choices">
            {knob.options.map(option => (
              <label>
                <input type="radio" name={name} checked={value === option} onChange={() => this.set(name, option)} />
                <span>{option}</span>
              </label>
            ))}
          </div>
        </fieldset>
      );
    }
    const id = `knob-${name}`;
    return (
      <div class={`knob knob-${knob.kind}`}>
        <label htmlFor={id} title={docs}>
          {name}
        </label>
        {knob.kind === 'switch' && (
          <input id={id} type="checkbox" checked={value === true} onChange={e => this.set(name, (e.target as HTMLInputElement).checked)} />
        )}
        {knob.kind === 'range' && [
          <input
            id={id}
            type="range"
            min={knob.min}
            max={knob.max}
            step={knob.step}
            value={value as number}
            onInput={e => this.set(name, Number((e.target as HTMLInputElement).value))}
          />,
          <output htmlFor={id}>{`${value}${knob.prop.unit ?? ''}`}</output>,
        ]}
        {knob.kind === 'text' && <input id={id} type="text" value={String(value)} onInput={e => this.set(name, (e.target as HTMLInputElement).value)} />}
      </div>
    );
  }

  private renderList(title: string, rows: { name: string; type: string; docs: string; default?: string }[]) {
    if (!rows.length) return null;
    return [
      <h3>{title}</h3>,
      <dl class="api">
        {rows.map(row => (
          <div>
            <dt>
              <code>{row.name}</code>
            </dt>
            <dd>
              {row.docs}
              <code class="type">{row.type}</code>
              {row.default && row.default !== "''" && <span class="default">Bawaan: {row.default.replaceAll("'", '')}</span>}
            </dd>
          </div>
        ))}
      </dl>,
    ];
  }

  render() {
    const { demo, api } = this;
    const knobs = (api?.props ?? []).flatMap(p => knobFor(p) ?? []);
    return (
      <Host>
        <h1>{demo.name}</h1>
        <p class="lead">{demo.summary}</p>

        <div class={{ bench: true, roomy: !!demo.width, stacked: demo.width === 'full' }}>
          <site-stage demo={demo} />
          {knobs.length > 0 && (
            <form class="knobs" aria-label="Pengaturan" onSubmit={e => e.preventDefault()}>
              {knobs.map(knob => this.renderKnob(knob))}
            </form>
          )}
        </div>

        <section>
          <h2>Detail yang dipikirkan</h2>
          <div class="notes">
            {demo.notes.map(note => (
              <div>
                <h3>{note.title}</h3>
                <p>{note.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2>Kode</h2>
          <p>Tempel di file HTML mana pun. Atributnya ikut berubah sesuai pengaturan di atas.</p>
          <pre tabindex="0" aria-label="Contoh kode" translate="no">
            <code>
              <span class="install">{INSTALL}</span>
              {`\n\n${this.sample}`}
            </code>
          </pre>
          <tac-button variant="secondary" onClick={this.copy}>
            <tac-icon name={this.copied ? 'check' : 'copy'} />
            {this.copied ? 'Tersalin' : 'Salin kode'}
          </tac-button>
        </section>

        {api && (
          <section>
            <h2>API</h2>
            {this.renderList('Props', api.props.map(p => ({ name: p.attr ?? p.name, type: p.type, docs: p.docs, default: p.default })))}
            {this.renderList('Events', api.events.map(e => ({ name: e.name, type: `CustomEvent<${e.detail}>`, docs: e.docs })))}
            {this.renderList('Methods', api.methods.map(m => ({ name: m.name, type: m.signature, docs: m.docs })))}
            {this.renderList('Slots', api.slots.map(s => ({ name: s.name || 'default', type: 'slot', docs: s.docs })))}
          </section>
        )}
      </Host>
    );
  }
}
