import { Component, Element, h, Host, Prop } from '@stencil/core';
import type { Demo } from './demo';

/** Shows one demo, live. The markup is managed by hand so the demo can change it freely. */
@Component({ tag: 'site-stage', shadow: false })
export class SiteStage {
  @Element() el!: HTMLElement;
  @Prop() demo!: Demo;

  private undo?: (() => void) | void;

  componentDidLoad() {
    this.el.innerHTML = this.demo.html;
    this.undo = this.demo.setup?.(this.el);
  }

  disconnectedCallback() {
    this.undo?.();
    this.undo = undefined;
  }

  render() {
    return <Host role="group" aria-label={`Demo ${this.demo.name}`} class={{ stage: true, fill: !!this.demo.fill }} />;
  }
}
