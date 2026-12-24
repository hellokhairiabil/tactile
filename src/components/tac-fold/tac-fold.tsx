import { Component, Element, Event, type EventEmitter, h, Prop, State, Watch } from '@stencil/core';
import { prefersLessMotion, speedOf, tick } from '../../utils/motion';
import { followPointer } from '../../utils/pointer';
import { frameLoop, Spring } from '../../utils/spring';
import { landsOn } from '../tac-toggle/toggle-logic';

const DRAG_SLOP = 4; // px
const RESISTANCE = 0.25; // past either end
const TOP_SPEED = 6; // folds per second
const STIFFNESS = 210;
const STILL = 2 * Math.sqrt(STIFFNESS); // damping without any bounce, for a tap
const THROWN = 19; // a little bounce, because someone threw it

/**
 * @slot - Foto-fotonya, berupa elemen `img`. Foto pertama ada di paling atas tumpukan.
 */
@Component({ tag: 'tac-fold', styleUrls: ['../tac-carousel/handle.css', 'tac-fold.css'], shadow: { delegatesFocus: true } })
export class TacFold {
  @Element() el!: HTMLElement;

  /** Semua foto terkumpul jadi satu tumpukan. */
  @Prop({ mutable: true, reflect: true }) folded = false;

  /**
   * Miringnya foto di dalam tumpukan. Isi 0 untuk tumpukan yang lurus.
   * @min 0
   * @max 12
   * @unit °
   */
  @Prop() tilt = 7;

  /** Dikirim setelah dilipat atau dibuka lewat pegangan, tap, atau keyboard. Isinya `true` kalau terlipat. */
  @Event() tacChange!: EventEmitter<boolean>;

  @State() private count = 0;

  private root?: HTMLElement;
  private handle!: HTMLElement;
  private dragged = false;
  private held = false;
  // 0 is open, 1 is folded. Everything on screen is worked out from this one number, in CSS.
  private fold = new Spring(0);
  private readonly loop = frameLoop(seconds => {
    const moving = this.fold.step(seconds / speedOf(this.el));
    this.show();
    return moving;
  });

  componentWillLoad() {
    this.fold.jump(Number(this.folded));
  }

  connectedCallback() {
    if (this.root) this.loop.start(); // it was moved in the page, maybe halfway through
  }

  disconnectedCallback() {
    this.loop.stop();
  }

  @Watch('folded')
  onFolded() {
    this.glide(this.fold.velocity);
  }

  private show() {
    this.root?.style.setProperty('--fold', this.fold.value.toFixed(4));
  }

  private glide(velocity: number, damping = STILL) {
    const target = Number(this.folded);
    this.fold = new Spring(this.fold.value, target, STIFFNESS, damping);
    this.fold.velocity = velocity;
    if (prefersLessMotion()) this.fold.jump(target);
    this.loop.start();
  }

  private set(folded: boolean) {
    if (folded === this.folded) return;
    this.folded = folded;
    tick();
    this.tacChange.emit(folded);
  }

  private onSlides(slot: HTMLSlotElement) {
    const photos = slot.assignedElements() as HTMLElement[];
    photos.forEach((photo, i) => photo.style.setProperty('--i', `${i}`));
    this.count = photos.length;
  }

  private onPointerDown(event: PointerEvent) {
    this.dragged = false;
    if (this.held || event.button !== 0) return;
    const track = event.currentTarget as HTMLElement;
    const travel = track.clientWidth - this.handle.offsetWidth;
    let last = 0;
    this.held = true;
    track.setAttribute('data-held', '');
    followPointer(event, {
      move: dx => {
        if (!this.dragged && Math.abs(dx) <= DRAG_SLOP) return;
        if (!this.dragged) last = dx;
        this.dragged = true;
        const { value } = this.fold;
        const outside = value < 0 || value > 1;
        this.fold.jump(value - ((dx - last) / travel) * (outside ? RESISTANCE : 1)); // to the right is open
        last = dx;
        this.loop.start();
      },
      end: ({ vx, cancelled }) => {
        this.held = false;
        track.removeAttribute('data-held');
        if (!this.dragged) return; // a tap, handled by click
        const speed = cancelled ? 0 : vx;
        this.set(!landsOn(false, (1 - this.fold.value) * travel, speed, travel));
        const velocity = Math.min(TOP_SPEED, Math.max(-TOP_SPEED, (-speed * 1000) / travel));
        this.glide(velocity, velocity ? THROWN : STILL);
      },
    });
  }

  private onClick(event: MouseEvent) {
    const byKeyboard = event.detail === 0;
    if (this.dragged && !byKeyboard) return;
    this.set(!this.folded);
    if (byKeyboard) this.fold.jump(Number(this.folded)); // at once: keys get pressed too often to wait for
  }

  render() {
    const { count, tilt, folded } = this;
    return (
      <div
        class="root"
        style={{ '--count': `${count}`, '--tilt': `${tilt}deg` }}
        ref={el => {
          this.root = el;
          this.show();
        }}
      >
        <div class="photos" onClick={() => folded && this.set(false)} onDragStart={e => e.preventDefault()}>
          <slot onSlotchange={e => this.onSlides(e.target as HTMLSlotElement)} />
        </div>
        <button
          type="button"
          role="switch"
          class="track hit"
          aria-label="Sebar foto"
          aria-checked={folded ? 'false' : 'true'}
          onPointerDown={e => this.onPointerDown(e)}
          onClick={e => this.onClick(e)}
        >
          <span class="handle" ref={el => (this.handle = el!)} />
        </button>
      </div>
    );
  }
}
