import { Component, Element, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { prefersLessMotion, speedOf } from '../../utils/motion';
import { frameLoop, Spring } from '../../utils/spring';
import { type Shape, shapesOf } from './icons';
import { canMorph, Morph } from './morph';

const KICK = 420; // degrees per second, one push against the bell
const HARDEST_KICK = 640;

// Lucide draws these two as outlines. Buttons for sound and video read better solid.
const solids: Partial<Record<string, Shape[]>> = {
  play: [['path', { d: 'M7.5 4.75v14.5l12.5-7.25z' }]],
  pause: [
    ['rect', { x: '6', y: '5.25', width: '3', height: '13.5' }],
    ['rect', { x: '15', y: '5.25', width: '3', height: '13.5' }],
  ],
};

/** One drawing of the icon. The old one stays mounted until the change is over, so it can come back. */
interface Layer {
  id: number;
  name: string;
  enters?: 'swap' | 'draw';
  drawn?: boolean;
  morph?: Morph;
}

/** True when a pen would rather start at the end of this path: on the left, or at the top of an upright line. */
const readsBackwards = (shape: SVGGeometryElement) => {
  const start = shape.getPointAtLength(0);
  const end = shape.getPointAtLength(shape.getTotalLength());
  return Math.abs(end.x - start.x) < 0.5 ? end.y < start.y : end.x < start.x;
};

@Component({ tag: 'tac-icon', styleUrl: 'tac-icon.css', shadow: true })
export class TacIcon {
  @Element() el!: HTMLElement;

  /** Nama icon, misalnya `copy`. Diambil dari Lucide, tapi baru sebagian yang tersedia. */
  @Prop({ reflect: true }) name!: string;

  /**
   * Cara icon bergerak saat `name` berubah. `morph` berlaku antara play, pause, menu, x, plus, minus, check,
   * chevron-down, chevron-up, dan arrow-right. Selain itu otomatis pakai `swap`.
   */
  @Prop() motion: 'swap' | 'morph' | 'draw' | 'none' = 'swap';

  /** Teks untuk screen reader. Kosongkan kalau icon-nya cuma hiasan. */
  @Prop() label = '';

  @State() private layers: Layer[] = [];

  private current!: Layer;
  private nextId = 0;
  private readonly bell = new Spring(0, 0, 580, 7); // degrees, with little to slow it down

  private readonly morphing = frameLoop(seconds => {
    const { morph } = this.current;
    if (!morph) return false;
    const moving = morph.step(seconds / speedOf(this.el));
    this.root.querySelector('svg:not([data-leaves]) path')?.setAttribute('d', morph.path);
    return moving;
  });

  private readonly swinging = frameLoop(seconds => {
    const moving = this.bell.step(seconds / speedOf(this.el));
    // It hangs from its top edge, while `scale` keeps working from the centre.
    const transform = moving ? `translateY(-42%) rotate(${this.bell.value}deg) translateY(42%)` : '';
    this.root.querySelectorAll('svg').forEach(svg => (svg.style.transform = transform));
    // The clapper hangs loose inside the bell, so it arrives a little later.
    if (this.name === 'bell') this.root.querySelector('path')?.setAttribute('transform', `rotate(${-0.02 * this.bell.velocity} 12 2)`);
    return moving;
  });

  private get root() {
    return this.el.shadowRoot!;
  }

  connectedCallback() {
    if (!this.current) return;
    this.morphing.start(); // it was moved in the page, maybe halfway through
    this.swinging.start();
  }

  disconnectedCallback() {
    this.morphing.stop();
    this.swinging.stop();
  }

  componentWillLoad() {
    this.show({ id: this.nextId++, name: this.name });
  }

  componentDidRender() {
    const { current, layers } = this;
    if (current.morph) this.morphing.start();
    if (current.enters === 'draw' && !current.drawn) this.draw(current);
    if (layers.length > 1) void this.dropOld(layers);
  }

  @Watch('name')
  onName(name: string) {
    const id = this.nextId++;
    if (this.motion === 'none') return this.show({ id, name });
    const calm = prefersLessMotion();
    if (this.motion === 'morph' && !calm && canMorph(this.current.name, name)) {
      this.current.morph ??= new Morph(this.current.name);
      this.current.morph.to(name);
      this.current.name = name;
      return;
    }
    const returning = this.layers.find(layer => layer.name === name);
    const enters = this.motion === 'draw' && !calm ? 'draw' : 'swap';
    this.show(returning ?? { id, name, enters }, this.layers);
  }

  /** Mengayunkan icon dari atas seperti lonceng, lalu berhenti sendiri. Kalau dipanggil lagi selagi berayun, ayunannya makin kencang. */
  @Method()
  async swing(): Promise<void> {
    if (prefersLessMotion()) return;
    const { velocity } = this.bell;
    this.bell.velocity = (velocity < 0 ? -1 : 1) * Math.min(Math.abs(velocity) + KICK, HARDEST_KICK);
    this.swinging.start();
  }

  private show(layer: Layer, others: Layer[] = []) {
    this.current = layer;
    this.layers = others.includes(layer) ? [...others] : [...others, layer];
  }

  private async dropOld(layers: Layer[]) {
    await Promise.allSettled(this.root.getAnimations().map(animation => animation.finished));
    if (this.layers === layers) this.layers = [this.current]; // nobody changed their mind
  }

  // One shape after another at one pace, the way a hand would do it.
  private draw(layer: Layer) {
    layer.drawn = true;
    const svg = this.root.querySelector('svg:last-child')!;
    const shapes = Array.from(svg.children) as SVGGeometryElement[];
    const lengths = shapes.map(shape => shape.getTotalLength());
    const total = lengths.reduce((sum, length) => sum + length, 0);
    const time = (length: number) => `calc(var(--tac-slow) * ${length / total})`;
    shapes.filter(readsBackwards).forEach(shape => (shape.style.strokeDashoffset = '-1.1'));
    svg.getBoundingClientRect(); // apply the start, or there is nothing to move from
    let drawn = 0;
    shapes.forEach(({ style }, i) => {
      style.transitionDuration = time(lengths[i]);
      style.transitionDelay = time(drawn);
      style.strokeDashoffset = '0';
      drawn += lengths[i];
    });
  }

  private renderLayer(layer: Layer) {
    const { id, name, enters, morph } = layer;
    const isCurrent = layer === this.current;
    const label = isCurrent ? this.label : '';
    return (
      <svg
        key={id}
        viewBox="0 0 24 24"
        class={{ solid: !!morph || !!solids[name] }}
        data-enters={enters}
        data-leaves={isCurrent ? undefined : this.current.enters ?? 'swap'}
        role={label ? 'img' : undefined}
        aria-label={label || undefined}
        aria-hidden={label ? undefined : 'true'}
      >
        {morph ? (
          <path d={morph.path} />
        ) : (
          (solids[name] ?? shapesOf(name)).map(([Tag, attrs]) => <Tag {...attrs} pathLength={enters === 'draw' ? '1' : undefined} />)
        )}
      </svg>
    );
  }

  render() {
    return <Host>{this.layers.map(layer => this.renderLayer(layer))}</Host>;
  }
}
