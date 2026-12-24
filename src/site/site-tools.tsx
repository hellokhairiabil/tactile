import { Component, Event, type EventEmitter, h, Host, State } from '@stencil/core';

const TEXT_SIZES = [100, 150, 200];
const root = document.documentElement;

const remember = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // private windows may refuse, the choice then lasts until reload
  }
};

/** Always at hand: ways to put every component on the page to the test. */
@Component({ tag: 'site-tools', shadow: false })
export class SiteTools {
  @Event() openIndex!: EventEmitter<void>;

  @State() slow = false;
  @State() xray = false;
  @State() text = TEXT_SIZES[0];
  @State() said = ''; // a button whose name changes is often not read out again
  @State() dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;

  private toggleSlow = () => {
    this.slow = !this.slow;
    root.style.setProperty('--tac-speed', this.slow ? '5' : '1');
  };

  private toggleXray = () => {
    this.xray = !this.xray;
    if (this.xray) root.style.setProperty('--tac-xray', '#d6006e');
    else root.style.removeProperty('--tac-xray');
  };

  private nextText = () => {
    this.text = TEXT_SIZES[(TEXT_SIZES.indexOf(this.text) + 1) % TEXT_SIZES.length];
    root.style.fontSize = `${this.text}%`;
    this.said = `Ukuran teks ${this.text}%.`;
  };

  private toggleDark = () => {
    this.dark = !this.dark;
    // Everything changes in the same frame. Colours with a transition of their own would trail behind the rest.
    const speed = root.style.getPropertyValue('--tac-speed');
    root.style.setProperty('--tac-speed', '0');
    root.dataset.theme = this.dark ? 'dark' : 'light';
    root.getBoundingClientRect();
    root.style.setProperty('--tac-speed', speed);
    document.querySelectorAll<HTMLMetaElement>('meta[name=theme-color]').forEach(meta => {
      meta.content = getComputedStyle(root).getPropertyValue('--tac-layer-1');
    });
    remember('theme', root.dataset.theme);
    this.said = `Tema ${this.dark ? 'gelap' : 'terang'}.`;
  };

  disconnectedCallback() {
    root.style.cssText = '';
  }

  render() {
    const tools = [
      { icon: 'list', label: 'Daftar', index: true, use: () => this.openIndex.emit() },
      { icon: 'snail', label: 'Slow-mo', on: this.slow, use: this.toggleSlow },
      { icon: 'scan', label: 'Area tap', on: this.xray, use: this.toggleXray },
      { icon: 'a-large-small', label: this.text === 100 ? 'Teks' : `${this.text}%`, name: `Ukuran teks ${this.text}%`, use: this.nextText },
      { icon: this.dark ? 'sun' : 'moon', label: this.dark ? 'Terang' : 'Gelap', name: `Ganti ke tema ${this.dark ? 'terang' : 'gelap'}`, use: this.toggleDark },
    ];
    return (
      <Host role="region" aria-label="Alat uji">
        <div>
          {tools.map(({ icon, label, name, on, index, use }) => (
            <button type="button" class={{ 'opens-index': !!index }} aria-label={name} aria-pressed={on === undefined ? undefined : `${on}`} onClick={use}>
              <tac-icon name={icon} />
              <span>{label}</span>
            </button>
          ))}
        </div>
        <p class="sr-only" role="status">
          {this.said}
        </p>
      </Host>
    );
  }
}
