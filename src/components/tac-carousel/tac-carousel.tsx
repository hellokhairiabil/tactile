import { Component, Element, Event, type EventEmitter, h, Prop, State } from '@stencil/core';
import { prefersLessMotion, speedOf, tick } from '../../utils/motion';
import { followPointer, landedOnDraggable } from '../../utils/pointer';
import { frameLoop, Spring } from '../../utils/spring';
import { landing, nearest, positionText, restingPoints } from './carousel-logic';

const DRAG_SLOP = 5; // px
const RESISTANCE = 0.35; // past the ends
const TOP_SPEED = 6; // slides per second, so a hard throw doesn't bounce far past the end
const STIFFNESS = 260;
const STILL = 2 * Math.sqrt(STIFFNESS); // damping without any bounce, for taps
const THROWN = 24; // a little bounce, because someone threw it

/**
 * @slot - Slide-nya. Setiap elemen di dalamnya jadi satu slide.
 */
@Component({ tag: 'tac-carousel', styleUrls: ['../../styles/handle.css', 'tac-carousel.css'], shadow: true })
export class TacCarousel {
  @Element() el!: HTMLElement;

  /** Nama carousel untuk screen reader. */
  @Prop() label = 'Galeri';

  /**
   * Seberapa banyak slide berikutnya terlihat di tepi. Isi 0 untuk mematikannya.
   * @min 0
   * @max 64
   * @step 4
   * @unit px
   */
  @Prop() peek = 28;

  /**
   * Jarak antar slide.
   * @min 0
   * @max 32
   * @unit px
   */
  @Prop() gap = 12;

  /** Dikirim saat slide aktif berganti, juga selagi masih di-scroll. Isinya index slide itu, mulai dari 0. */
  @Event() tacChange!: EventEmitter<number>;

  @State() private index = 0;
  @State() private stops = [0];

  private view!: HTMLElement;
  private handle?: HTMLElement;
  private status!: HTMLElement;
  private slides: HTMLElement[] = [];
  private stride = 1; // px from one slide to the next
  private pressedAt?: number;
  private held = false;
  private dragged = false;
  // At rest the browser scrolls and snaps. This takes over for a mouse, the handle and the way to a stop.
  private position = new Spring(0);
  private readonly observer = new ResizeObserver(() => this.measure());
  private readonly loop = frameLoop(seconds => {
    const moving = this.position.step(seconds / speedOf(this.el));
    this.show();
    if (!moving && !this.held) this.view.removeAttribute('data-moving'); // hand it back to the browser
    return moving;
  });

  connectedCallback() {
    if (!this.view) return;
    this.observe();
    if (this.view.hasAttribute('data-moving')) this.loop.start(); // it was moved in the page, halfway through
  }

  disconnectedCallback() {
    this.loop.stop();
    this.observer.disconnect();
  }

  private get end(): number {
    return this.stops[this.stops.length - 1];
  }

  private onSlides(slot: HTMLSlotElement) {
    this.slides = slot.assignedElements() as HTMLElement[];
    this.slides.forEach((slide, i) => {
      if (slide.matches('img, figure, article')) return; // already means something by itself
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-label', `${i + 1} dari ${this.slides.length}`);
    });
    this.observe();
  }

  private observe() {
    this.observer.disconnect();
    [this.view, ...this.slides.slice(0, 1)].forEach(el => this.observer.observe(el));
  }

  private measure() {
    const [first, second] = this.slides.map(slide => slide.getBoundingClientRect().left);
    this.stride = second === undefined ? this.view.clientWidth : second - first;
    this.stops = restingPoints(this.slides.length, (this.view.scrollWidth - this.view.clientWidth) / this.stride);
    this.index = nearest(this.stops, this.view.scrollLeft / this.stride);
    requestAnimationFrame(() => this.placeHandle()); // it may have to be rendered first
  }

  private placeHandle() {
    if (!this.handle) return;
    const progress = Math.min(1, Math.max(0, this.view.scrollLeft / this.stride / this.end));
    this.handle.style.translate = `calc((var(--track) - 100%) * ${progress}) -50%`;
  }

  /** Follows the scroll position, whoever is scrolling. */
  private sync() {
    this.placeHandle();
    const index = nearest(this.stops, this.view.scrollLeft / this.stride);
    if (index === this.index) return;
    this.index = index;
    if (this.held) tick();
    this.tacChange.emit(index);
  }

  private show() {
    const { value } = this.position;
    const inside = Math.min(this.end, Math.max(0, value));
    this.view.scrollLeft = inside * this.stride;
    this.view.style.translate = value === inside ? '' : `${(inside - value) * this.stride}px`;
    this.sync();
  }

  /** Takes over from the browser, exactly where it is. */
  private take() {
    if (this.view.hasAttribute('data-moving')) return;
    this.view.setAttribute('data-moving', '');
    this.position = new Spring(this.view.scrollLeft / this.stride);
  }

  private glideTo(target: number, velocity: number, damping: number) {
    this.position = new Spring(this.position.value, target, STIFFNESS, damping);
    this.position.velocity = velocity;
    if (prefersLessMotion()) this.position.jump(target);
    this.loop.start();
  }

  /** Moves along with the pointer until it is let go. */
  private hold(event: PointerEvent, slidesPerPixel: number) {
    const control = event.currentTarget as HTMLElement;
    let last = 0;
    this.held = true;
    control.setAttribute('data-held', '');
    followPointer(event, {
      move: dx => {
        const outside = this.position.value < 0 || this.position.value > this.end;
        const step = (dx - last) * slidesPerPixel * (outside ? RESISTANCE : 1);
        last = dx;
        this.position.value += step;
        this.position.target += step;
        this.loop.start();
      },
      end: ({ vx }) => {
        this.held = false;
        control.removeAttribute('data-held');
        const velocity = Math.min(TOP_SPEED, Math.max(-TOP_SPEED, vx * 1000 * slidesPerPixel));
        const target = this.stops[landing(this.stops, this.position.target, velocity)];
        this.glideTo(target, velocity || this.position.velocity, velocity ? THROWN : STILL);
      },
    });
  }

  private onSlidePress(event: PointerEvent) {
    if (this.held || event.button !== 0 || landedOnDraggable(event)) return;
    this.dragged = false;
    if (this.view.hasAttribute('data-moving')) {
      this.dragged = true; // catching it is not a click
      this.position.jump(this.position.value);
      this.hold(event, -1 / this.stride);
    } else if (event.pointerType === 'mouse') {
      this.pressedAt = event.clientX;
    }
  }

  // A press becomes a drag only once it moves, so a link inside a slide still gets its click.
  private onSlideMove(event: PointerEvent) {
    if (this.pressedAt === undefined || this.held) return;
    if (!(event.buttons & 1)) this.pressedAt = undefined;
    else if (Math.abs(event.clientX - this.pressedAt) > DRAG_SLOP) {
      this.pressedAt = undefined;
      this.dragged = true;
      this.take();
      this.hold(event, -1 / this.stride);
    }
  }

  private onSlideClick(event: MouseEvent) {
    if (!this.dragged || event.detail === 0) return;
    event.preventDefault();
    event.stopPropagation();
  }

  private onTrackPress(event: PointerEvent) {
    if (this.held || event.button !== 0) return;
    const track = event.currentTarget as HTMLElement;
    event.preventDefault(); // or Safari on a Mac selects all the text the mouse passes
    track.focus({ preventScroll: true });
    const handle = this.handle!.getBoundingClientRect();
    const slidesPerPixel = this.end / (track.clientWidth - handle.width);
    this.take();
    this.glideTo(this.position.value, 0, STILL);
    if (event.clientX < handle.left || event.clientX > handle.right) {
      const away = (event.clientX - handle.left - handle.width / 2) * slidesPerPixel;
      this.glideTo(Math.min(this.end, Math.max(0, this.position.value + away)), 0, STILL);
    }
    this.hold(event, slidesPerPixel);
  }

  private onKeyDown(event: KeyboardEvent) {
    const last = this.stops.length - 1;
    const onHandle = event.currentTarget !== this.view;
    const targets: Record<string, number> = {
      ArrowRight: this.index + 1,
      ArrowLeft: this.index - 1,
      ...(onHandle && { ArrowUp: this.index + 1, ArrowDown: this.index - 1 }), // on the slides these scroll the page
      Home: 0,
      End: last,
    };
    if (!(event.key in targets) || event.target !== event.currentTarget) return;
    event.preventDefault();
    this.take();
    this.position.jump(this.stops[Math.min(last, Math.max(0, targets[event.key]))]);
    this.show(); // at once: keys get pressed too often to wait for
    if (!onHandle) this.status.textContent = positionText(this.index, this.stops.length, this.slides.length); // the handle says it by itself
    this.loop.start();
  }

  render() {
    const { stops, index, slides, peek, gap } = this;
    return [
      <div class="window">
        <div
          class="view"
          role="group"
          tabindex="0"
          aria-roledescription="carousel"
          aria-label={this.label}
          style={{ '--gap': `${gap}px`, '--rest': `${peek > 0 && slides.length > 1 ? peek + gap : 0}px` }}
          ref={el => (this.view = el!)}
          onScroll={() => this.sync()}
          onPointerDown={e => this.onSlidePress(e)}
          onPointerMove={e => this.onSlideMove(e)}
          onClickCapture={e => this.onSlideClick(e)}
          onDragStart={e => e.preventDefault()}
          onKeyDown={e => this.onKeyDown(e)}
        >
          <slot onSlotchange={e => this.onSlides(e.target as HTMLSlotElement)} />
        </div>
      </div>,
      stops.length > 1 && (
        <div
          class="track hit"
          role="slider"
          tabindex="0"
          aria-label="Posisi slide"
          aria-valuemin="1"
          aria-valuemax={stops.length}
          aria-valuenow={index + 1}
          aria-valuetext={positionText(index, stops.length, slides.length)}
          onPointerDown={e => this.onTrackPress(e)}
          onKeyDown={e => this.onKeyDown(e)}
        >
          <span class="handle" ref={el => (this.handle = el)} />
        </div>
      ),
      <span class="sr-only" role="status" ref={el => (this.status = el!)} />,
    ];
  }
}
