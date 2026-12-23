// @ts-check

const html = String.raw;
const css = String.raw;

const stylesheet = new CSSStyleSheet();

stylesheet.replaceSync(css`
  :host([hidden]),
  [hidden],
  ::slotted([hidden]) {
    display: none !important;
  }
`);

const template = document.createElement('template');

template.innerHTML = html`
  <button type="button" part="button">
    <slot name="copy">Copy</slot>
    <slot name="success" hidden>Copied</slot>
    <slot name="error" hidden>Failed</slot>
  </button>
`;

/**
 * A custom element for copying text to the clipboard using the Clipboard API.
 * Supports copying a directly provided value or content from another element,
 * with customizable visual feedback for successful and failed operations.
 *
 * @see https://github.com/georapbox/clipboard-copy-element#readme
 *
 * @tagname clipboard-copy
 * @extends HTMLElement
 *
 * @slot copy - Content displayed inside the button in its initial state. Defaults to "Copy".
 * @slot success - Content displayed inside the button after a successful copy operation. Defaults to "Copied".
 * @slot error - Content displayed inside the button after a failed copy operation. Defaults to "Failed".
 *
 * @csspart button - The internal button that triggers the copy operation.
 * @csspart button--success - The internal button while success feedback is displayed.
 * @csspart button--error - The internal button while error feedback is displayed.
 * @csspart button--disabled - The internal button when the component is disabled.
 *
 * @event {CustomEvent<{ value: string }>} clipboard-copy-success - Dispatched after text has been successfully copied to the clipboard.
 * @event {CustomEvent<{ error: unknown }>} clipboard-copy-error - Dispatched when an error occurs during the copy operation.
 */
export class ClipboardCopy extends HTMLElement {
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  #timeout = void 0;

  /** @type {HTMLButtonElement | null} */
  #buttonEl = null;

  /** @type {HTMLSlotElement | null} */
  #copySlot = null;

  /** @type {HTMLSlotElement | null} */
  #successSlot = null;

  /** @type {HTMLSlotElement | null} */
  #errorSlot = null;

  constructor() {
    super();

    let shadowRoot = this.shadowRoot;

    if (!shadowRoot) {
      shadowRoot = this.attachShadow({ mode: 'open' });
      shadowRoot.adoptedStyleSheets = [stylesheet];
      shadowRoot.appendChild(template.content.cloneNode(true));
    }

    this.#buttonEl = shadowRoot.querySelector('button');
    this.#copySlot = shadowRoot.querySelector('slot[name="copy"]');
    this.#successSlot = shadowRoot.querySelector('slot[name="success"]');
    this.#errorSlot = shadowRoot.querySelector('slot[name="error"]');
  }

  static get observedAttributes() {
    return ['disabled'];
  }

  /**
   * Lifecycle method that is called when attributes are changed, added, removed, or replaced.
   *
   * @param {string} name - The name of the attribute.
   * @param {string | null} oldValue - The old value of the attribute.
   * @param {string | null} newValue - The new value of the attribute.
   */
  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'disabled' && oldValue !== newValue) {
      if (this.#buttonEl) {
        this.#buttonEl.disabled = this.disabled;
        this.#buttonEl.setAttribute('aria-disabled', this.disabled.toString());

        if (this.#buttonEl.part.contains('button')) {
          this.#buttonEl.part.toggle('button--disabled', this.disabled);
        }
      }
    }
  }

  /**
   * The text to copy to the clipboard. Takes precedence over `from`
   * when a non-empty value is provided.
   *
   * @type {string}
   * @attribute value
   * @reflect
   * @default ''
   */
  get value() {
    return this.getAttribute('value') || '';
  }

  set value(value) {
    this.setAttribute('value', value != null ? value.toString() : value);
  }

  /**
   * A CSS selector identifying the source element from which to copy content.
   * Used when `value` is empty.
   *
   * The selector is resolved within the same document or shadow root
   * as the component.
   *
   * For input, textarea, and select elements, copies their current value.
   * For select elements with multiple selections, copies the value of
   * the first selected option.
   * For anchor elements with an `href` attribute, copies their resolved URL.
   * For all other elements, copies their text content.
   *
   * @type {string}
   * @attribute from
   * @reflect
   * @default ''
   */
  get from() {
    return this.getAttribute('from') || '';
  }

  set from(value) {
    this.setAttribute('from', value != null ? value.toString() : value);
  }

  /**
   * Disables the component, preventing the user from triggering a copy operation.
   *
   * @type {boolean}
   * @attribute disabled
   * @reflect
   * @default false
   */
  get disabled() {
    return this.hasAttribute('disabled');
  }

  set disabled(value) {
    this.toggleAttribute('disabled', !!value);
  }

  /**
   * The duration, in milliseconds, for which success or error feedback
   * is displayed before the button returns to its initial state.
   * Clicking the button while feedback is displayed has no effect.
   * Set to 0 to disable visual feedback.
   * Invalid, negative, or non-finite values fall back to the default duration.
   *
   * @type {number}
   * @attribute feedback-duration
   * @reflect
   * @default 1000
   */
  get feedbackDuration() {
    const value = this.getAttribute('feedback-duration');

    if (value === null || value.trim() === '') {
      return 1000;
    }

    const duration = Number(value);

    return Number.isFinite(duration) && duration >= 0 ? duration : 1000;
  }

  set feedbackDuration(value) {
    this.setAttribute('feedback-duration', value != null ? value.toString() : value);
  }

  /**
   * Lifecycle method that is called when the element is added to the DOM.
   */
  connectedCallback() {
    this.#upgradeProperty('value');
    this.#upgradeProperty('from');
    this.#upgradeProperty('disabled');
    this.#upgradeProperty('feedbackDuration');

    this.#buttonEl?.addEventListener('click', this.#handleClick);
  }

  /**
   * Lifecycle method that is called when the element is removed from the DOM.
   */
  disconnectedCallback() {
    this.#buttonEl?.removeEventListener('click', this.#handleClick);

    // `disconnectedCallback` is also called when the element is moved to a different document,
    // via `Document: adoptNode()` method, therefore we reset the component to its initial state.
    this.#resetFeedback();
  }

  /**
   * Resolves the text to copy from `value` or the source element
   * identified by `from`, writes it to the clipboard, and handles
   * the resulting feedback state and event dispatch.
   */
  async #copyToClipboard() {
    if (!this.value && !this.from) {
      return;
    }

    try {
      let copyValue = '';

      if (this.value) {
        copyValue = this.value;
      } else if (this.from) {
        const root = this.getRootNode();

        if (!(root instanceof Document || root instanceof ShadowRoot)) {
          return;
        }

        const element = root.querySelector(this.from);

        if (!element) {
          return;
        }

        if (
          element instanceof HTMLInputElement ||
          element instanceof HTMLTextAreaElement ||
          element instanceof HTMLSelectElement
        ) {
          copyValue = element.value;
        } else if (element instanceof HTMLAnchorElement && element.hasAttribute('href')) {
          copyValue = element.href;
        } else {
          copyValue = element.textContent || '';
        }
      }

      await navigator.clipboard.writeText(copyValue);

      this.#showFeedback('success');
      this.#emit('clipboard-copy-success', { value: copyValue });
    } catch (error) {
      this.#showFeedback('error');
      this.#emit('clipboard-copy-error', { error });
    }
  }

  /**
   * Handles clicks on the internal button, triggering a copy operation
   * unless the component is disabled or feedback is currently displayed.
   *
   * @param {MouseEvent} evt - The click event.
   */
  #handleClick = evt => {
    evt.preventDefault();

    if (this.disabled || this.#timeout) {
      return;
    }

    this.#copyToClipboard();
  };

  /**
   * Displays success or error feedback by updating slot visibility
   * and CSS parts, and schedules a reset to the initial state.
   * Does nothing when the feedback duration is zero.
   *
   * @param {'success' | 'error'} status - The feedback status to display.
   */
  #showFeedback(status) {
    const duration = this.feedbackDuration;

    if (duration === 0) {
      return;
    }

    if (this.#copySlot) {
      this.#copySlot.hidden = true;
    }

    if (this.#successSlot) {
      this.#successSlot.hidden = status !== 'success';
    }

    if (this.#errorSlot) {
      this.#errorSlot.hidden = status !== 'error';
    }

    this.#buttonEl?.part.remove('button--success');
    this.#buttonEl?.part.remove('button--error');
    this.#buttonEl?.part.add(`button--${status}`);

    if (this.#timeout) {
      clearTimeout(this.#timeout);
    }

    this.#timeout = setTimeout(() => {
      this.#resetFeedback();
    }, duration);
  }

  /**
   * Restores the initial visual state by clearing the feedback timeout,
   * showing the copy slot, hiding the feedback slots, and removing
   * the status-specific CSS parts.
   */
  #resetFeedback() {
    if (this.#timeout) {
      clearTimeout(this.#timeout);
    }

    this.#timeout = void 0;

    if (this.#copySlot) {
      this.#copySlot.hidden = false;
    }

    if (this.#successSlot) {
      this.#successSlot.hidden = true;
    }

    if (this.#errorSlot) {
      this.#errorSlot.hidden = true;
    }

    this.#buttonEl?.part.remove('button--success');
    this.#buttonEl?.part.remove('button--error');
  }

  /**
   * Dispatches an event, using CustomEvent when detail is provided.
   *
   * @template T
   * @param {string} type - The event type.
   * @param {T} [detail] - Optional event detail.
   * @param {{ cancelable?: boolean }} [options] - Event options.
   * @returns {boolean} Whether the event was not canceled.
   */
  #emit(type, detail, { cancelable = false } = {}) {
    const options = { bubbles: true, composed: true, cancelable };
    const event = detail === undefined ? new Event(type, options) : new CustomEvent(type, { ...options, detail });
    return this.dispatchEvent(event);
  }

  /**
   * Re-applies a property value that may have been set on the element
   * instance before the custom element was defined.
   *
   * This handles cases where a framework sets a property on the element
   * before its definition is loaded. Without this step, the own property
   * on the instance would shadow the class setter and prevent it from
   * running after upgrade.
   *
   * @see https://web.dev/articles/custom-elements-best-practices#make_properties_lazy
   *
   * @param {'value' | 'from' | 'disabled' | 'feedbackDuration'} prop - The property name to upgrade.
   */
  #upgradeProperty(prop) {
    const instance = /** @type {HTMLElement & Record<string, unknown>} */ (this);

    if (Object.hasOwn(instance, prop)) {
      const value = instance[prop];
      delete instance[prop];
      instance[prop] = value;
    }
  }

  /**
   * Registers the custom element in the specified registry, unless already defined.
   *
   * @param {{ prefix?: string, registry?: CustomElementRegistry }} [options] - Registration options.
   */
  static define(options = {}) {
    const { prefix = '', registry = globalThis.customElements } = options;

    if (!registry) {
      return;
    }

    const tagName = prefix ? `${prefix}-clipboard-copy` : 'clipboard-copy';

    if (!registry.get(tagName)) {
      registry.define(tagName, this);
    }
  }
}
