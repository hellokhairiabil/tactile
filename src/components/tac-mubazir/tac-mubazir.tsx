import { AttachInternals, Component, Event, type EventEmitter, h, Prop, State } from '@stencil/core';

// The lines are drawn by the font: its `calt` rules swap in underlined letters. See scripts/mubazir-font.
@Component({ tag: 'tac-mubazir', styleUrl: 'tac-mubazir.css', shadow: { delegatesFocus: true }, formAssociated: true })
export class TacMubazir {
  /** Judul kotak teks. */
  @Prop() label = 'Tulisan';

  /** Isi kotak teks. */
  @Prop({ mutable: true }) value = '';

  /** Menggarisi frasa yang mubazir. */
  @Prop({ mutable: true, reflect: true }) marked = true;

  /** Nama field saat dikirim lewat form. */
  @Prop({ reflect: true }) name?: string;

  /** Kotak teks tidak bisa dipakai. */
  @Prop({ reflect: true }) disabled = false;

  /** Dikirim setiap user mengubah isinya. */
  @Event() tacChange!: EventEmitter<string>;

  @AttachInternals() internals!: ElementInternals;

  @State() private blocked = false; // by a <fieldset disabled> around it

  private initial = '';

  componentWillLoad() {
    this.initial = this.value;
  }

  componentDidRender() {
    this.internals.setFormValue(this.value);
  }

  formResetCallback() {
    this.value = this.initial;
  }

  formDisabledCallback(disabled: boolean) {
    this.blocked = disabled;
  }

  private onInput(event: InputEvent) {
    this.value = (event.target as HTMLTextAreaElement).value;
    this.internals.setFormValue(this.value); // before the event, whose listeners may read the form
    this.tacChange.emit(this.value);
  }

  private onToggle(event: CustomEvent<boolean>) {
    event.stopPropagation(); // our own tacChange is about the text
    this.marked = event.detail;
  }

  render() {
    return [
      <label htmlFor="text">{this.label}</label>,
      <textarea id="text" spellcheck={false} value={this.value} disabled={this.disabled || this.blocked} onInput={e => this.onInput(e as InputEvent)} />,
      <tac-toggle label="Garisi kata mubazir" checked={this.marked} onTacChange={e => this.onToggle(e)} />,
    ];
  }
}
