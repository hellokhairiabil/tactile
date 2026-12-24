import { AttachInternals, Component, Element, Event, type EventEmitter, h, Host, Prop, State, Watch } from '@stencil/core';
import { problemWith } from './input-logic';
import { digitsOf, eraseThroughSeparator, formatRupiah } from './rupiah';

@Component({
  tag: 'tac-input',
  styleUrls: ['../tac-slider/field.css', 'tac-input.css'],
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class TacInput {
  @Element() el!: HTMLElement;

  /** Teks di atas field. */
  @Prop() label = '';

  /** Isinya. Dengan `format="rupiah"`, angka polosnya saja. */
  @Prop({ mutable: true }) value = ''; // not reflected, or a password would end up in the page's HTML

  /** Jenis field. */
  @Prop() type: 'text' | 'email' | 'password' | 'search' = 'text';

  /** Contoh isi yang muncul selagi kosong. */
  @Prop() placeholder = '';

  /** Penjelasan di bawah field. */
  @Prop() hint = '';

  /** Pesan error dari luar, misalnya dari server. Menggantikan pesan default. */
  @Prop() error = '';

  /** Wajib diisi. */
  @Prop({ reflect: true }) required = false;

  /** `rupiah` menambahkan titik ribuan selagi diketik. */
  @Prop() format: 'none' | 'rupiah' = 'none';

  /** Nama field saat dikirim lewat form. */
  @Prop({ reflect: true }) name?: string;

  /** Field tidak bisa dipakai. */
  @Prop({ reflect: true }) disabled = false;

  /** Tampilkan tombol untuk mengosongkan field. */
  @Prop() clearable = false;

  /** Nilai `autocomplete` untuk browser. Kalau kosong, mengikuti `type`. */
  @Prop() autocomplete?: string;

  /** Dikirim setiap user mengubah isinya. */
  @Event() tacChange!: EventEmitter<string>;

  @AttachInternals() internals!: ElementInternals;

  @State() private complaining = false;
  @State() private revealed = false;
  @State() private blocked = false; // by a <fieldset disabled> around it

  private initial = '';
  private input?: HTMLInputElement;
  private lastMessage = '';
  private selection?: [number, number];

  componentWillLoad() {
    this.initial = this.value ??= '';
  }

  componentDidRender() {
    const input = this.input!;
    const shown = this.rupiah ? formatRupiah(this.value).text : this.value;
    if (input.value !== shown) input.value = shown;
    if (this.selection) input.setSelectionRange(...this.selection);
    this.selection = undefined;

    this.submitValue();
    const problem = this.problem;
    if (this.error) this.internals.setValidity({ customError: true }, this.error, input);
    else if (problem) this.internals.setValidity({ [problem.flag]: true }, problem.message, input);
    else this.internals.setValidity({});
  }

  @Watch('value')
  @Watch('type')
  @Watch('required')
  onFixed() {
    this.value ??= ''; // what a framework passes while there is nothing yet
    if (!this.problem) this.complaining = false;
  }

  formResetCallback() {
    this.value = this.initial;
    this.complaining = false;
    this.revealed = false;
  }

  formDisabledCallback(disabled: boolean) {
    this.blocked = disabled;
  }

  private get rupiah() {
    return this.format === 'rupiah';
  }

  private get problem() {
    return problemWith(this.value, this.rupiah ? 'text' : this.type, this.required);
  }

  private submitValue() {
    this.internals.setFormValue(this.rupiah ? digitsOf(this.value) : this.value);
  }

  private change(value: string) {
    if (value === this.value) return;
    this.value = value;
    this.submitValue(); // before the event, whose listeners may read the form
    this.tacChange.emit(value);
  }

  private onInput(event: InputEvent) {
    const input = this.input!;
    if (!this.rupiah) return this.change(input.value);
    let text = input.value;
    let caret = input.selectionStart ?? text.length;
    // A typed comma would turn the digits after it into cents. Cents only come from pasting.
    if (event.data === ',' && event.inputType === 'insertText') text = text.slice(0, --caret) + text.slice(caret + 1);
    if (event.inputType?.startsWith('delete')) {
      const forward = event.inputType === 'deleteContentForward';
      ({ text, caret } = eraseThroughSeparator(digitsOf(this.value), text, caret, forward));
    }
    const masked = formatRupiah(text, caret);
    input.value = masked.text;
    input.setSelectionRange(masked.caret, masked.caret);
    this.change(digitsOf(masked.text));
  }

  private onFocusOut(event: FocusEvent) {
    // Moving to the clear or show button is not leaving the field.
    if ((event.currentTarget as Element).contains(event.relatedTarget as Node | null)) return;
    this.complaining = !!this.problem;
  }

  private onInvalid(event: Event) {
    event.preventDefault(); // our own message replaces the browser's bubble
    this.complaining = true;
    const fields = Array.from(this.internals.form?.elements ?? []);
    if (fields.find(field => field.tagName !== 'FIELDSET' && field.matches(':invalid')) === this.el) this.input!.focus();
  }

  private clear() {
    this.change('');
    this.input!.focus();
  }

  private reveal() {
    const { selectionStart, selectionEnd } = this.input!;
    this.selection = [selectionStart ?? 0, selectionEnd ?? 0];
    this.revealed = !this.revealed;
  }

  private renderButton(label: string, icon: string, onClick: () => void) {
    return (
      // Holding back pointerdown leaves the focus, the caret and the phone keyboard where they are.
      <button type="button" key={icon === 'x' ? 'clear' : 'reveal'} class="hit" aria-label={label} onPointerDown={e => e.preventDefault()} onClick={onClick}>
        <tac-icon name={icon} />
      </button>
    );
  }

  render() {
    const { label, type, hint } = this;
    const disabled = this.disabled || this.blocked;
    const password = !this.rupiah && type === 'password';
    const error = this.error || (this.complaining ? (this.problem?.message ?? '') : '');
    const message = error || hint;
    if (message) this.lastMessage = message;
    const shownType = this.rupiah || (password && this.revealed) ? 'text' : type;
    const autocomplete = this.autocomplete ?? (this.rupiah ? 'off' : type === 'email' ? 'email' : password ? 'current-password' : 'off');
    return (
      <Host onInvalid={(e: Event) => this.onInvalid(e)}>
        <label class="label" htmlFor="field">
          {label}
          {this.rupiah && <span class="sr-only"> (rupiah)</span>}
        </label>
        <div class={{ box: true, wrong: !!error }} onFocusout={(e: FocusEvent) => this.onFocusOut(e)}>
          {this.rupiah && (
            <label class="prefix" htmlFor="field" aria-hidden="true">
              Rp
            </label>
          )}
          <input
            id="field"
            key="field"
            type={shownType}
            inputMode={this.rupiah ? 'numeric' : type === 'email' || type === 'search' ? type : undefined}
            autocomplete={autocomplete}
            spellcheck={type === 'text' && !this.rupiah}
            autocapitalize={type === 'text' ? undefined : 'off'}
            enterkeyhint={type === 'search' ? 'search' : undefined}
            placeholder={this.placeholder}
            disabled={disabled}
            aria-required={this.required ? 'true' : undefined}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={message ? 'message' : undefined}
            ref={el => (this.input = el)}
            onInput={e => this.onInput(e as InputEvent)}
            onKeyDown={e => e.key === 'Enter' && !e.isComposing && this.internals.form?.requestSubmit()}
          />
          {this.clearable && this.value !== '' && !disabled && this.renderButton('Kosongkan', 'x', () => this.clear())}
          {password &&
            !disabled &&
            this.renderButton(this.revealed ? 'Sembunyikan password' : 'Tampilkan password', this.revealed ? 'eye-off' : 'eye', () => this.reveal())}
        </div>
        <div class={{ message: true, open: !!message, wrong: !!error }} aria-live="polite">
          <div>
            <p id="message" aria-hidden={message ? undefined : 'true'}>
              {message || this.lastMessage}
            </p>
          </div>
        </div>
      </Host>
    );
  }
}
