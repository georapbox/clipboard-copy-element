const stylesheet = new CSSStyleSheet();

stylesheet.replaceSync(/* css */ `
  :host {
    display: block;
    box-sizing: border-box;

    --bf-color-background: light-dark(#ffffff, #26292e);
    --bf-color-text: light-dark(#363940, #dbdde1);
    --bf-color-border: light-dark(#e2e4e8, #34373d);
    --bf-color-header-background: light-dark(#eff0f3, #33363d);
    --bf-color-title-background: light-dark(#e2e4e8, #454951);
    --bf-color-title-text: light-dark(#363940, #dbdde1);
    --bf-color-control-red: #ff5f57;
    --bf-color-control-yellow: #febc2e;
    --bf-color-control-green: #28c840;

    --bf-padding: 0.5rem;
    --bf-border-radius: 0.5rem;
    --bf-title-max-inline-size: 30rem;
  }

  :host *,
  :host *::before,
  :host *::after {
    box-sizing: inherit;
  }

  :host([hidden]),
  [hidden],
  ::slotted([hidden]) {
    display: none !important;
  }

  .frame {
    display: flex;
    flex-direction: column;
    min-inline-size: 0;
    border: 1px solid var(--bf-color-border);
    border-radius: var(--bf-border-radius);
    background-color: var(--bf-color-background);
    color: var(--bf-color-text);
  }

  .header {
    --_control-size: 0.75rem;
    --_control-gap: 0.375rem;

    display: grid;
    grid-template-columns: minmax(calc(3 * var(--_control-size) + 2 * var(--_control-gap) + 0.5rem), 1fr) minmax(0, var(--bf-title-max-inline-size)) minmax(0, 1fr);
    align-items: center;
    min-block-size: 2.5rem;
    padding: 0.5rem 0.75rem;
    background-color: var(--bf-color-header-background);
    border-start-start-radius: inherit;
    border-start-end-radius: inherit;
  }

  .controls {
    display: flex;
    align-items: center;
    gap: var(--_control-gap);
  }

  .control {
    flex: none;
    inline-size: var(--_control-size);
    block-size: var(--_control-size);
    border-radius: 50%;
  }

  .control-red {
    background-color: var(--bf-color-control-red);
  }

  .control-yellow {
    background-color: var(--bf-color-control-yellow);
  }

  .control-green {
    background-color: var(--bf-color-control-green);
  }

  .title {
    display: flex;
    align-items: center;
    justify-content: center;
    inline-size: 100%;
    padding: 0.25rem 0.5rem;
    border-radius: 0.375rem;
    background-color: var(--bf-color-title-background);
    color: var(--bf-color-title-text);
    font-family: system-ui, sans-serif;
    font-size: 0.8125rem;
    line-height: 1.4;
    text-align: center;
    text-decoration: none;
  }

  .title:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
  }

  .title-text {
    direction: ltr;
    min-inline-size: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  ::slotted([slot='icon']) {
    flex: none;
    inline-size: 1em;
    block-size: 1em;
    margin-inline-end: 0.375rem;
    object-fit: contain;
  }

  .body {
    padding: var(--bf-padding);
    border-end-start-radius: inherit;
    border-end-end-radius: inherit;
  }

  :host([flush]) .body {
    padding: 0;
    overflow: hidden;
  }

  :host([flush]) ::slotted(img:only-child),
  :host([flush]) ::slotted(iframe:only-child) {
    display: block;
  }
`);

const template = document.createElement('template');

template.innerHTML = /* html */ `
  <div class="frame" part="base">
    <div class="header" part="header">
      <div class="controls" part="controls" aria-hidden="true">
        <span class="control control-red"></span>
        <span class="control control-yellow"></span>
        <span class="control control-green"></span>
      </div>

      <a class="title" part="title" hidden>
        <slot name="icon"></slot>
        <span class="title-text" part="title-text"></span>
      </a>
    </div>

    <div class="body" part="body">
      <slot></slot>
    </div>
  </div>
`;

/**
 * A lightweight, customizable web component for displaying HTML content within a browser-like frame.
 *
 * @tagname browser-frame
 * @extends HTMLElement
 *
 * @slot - The content to display inside the browser frame.
 * @slot icon - An optional icon displayed alongside the URL in the address bar.
 *
 * @csspart base - The outer container of the browser frame.
 * @csspart header - The header containing the window controls and address bar.
 * @csspart controls - The container of the decorative window controls.
 * @csspart title - The address bar containing the URL text and optional icon.
 * @csspart title-text - The text displaying the URL in the address bar.
 * @csspart body - The container for the slotted content.
 *
 * @cssproperty --bf-color-background - The background color of the browser frame.
 * @cssproperty --bf-color-text - The text color of the browser frame.
 * @cssproperty --bf-color-border - The border color of the browser frame.
 * @cssproperty --bf-color-header-background - The background color of the header.
 * @cssproperty --bf-color-title-background - The background color of the address bar.
 * @cssproperty --bf-color-title-text - The text color of the address bar.
 * @cssproperty --bf-color-control-red - The color of the red window control.
 * @cssproperty --bf-color-control-yellow - The color of the yellow window control.
 * @cssproperty --bf-color-control-green - The color of the green window control.
 * @cssproperty --bf-padding - The padding of the content container.
 * @cssproperty --bf-border-radius - The border radius of the browser frame.
 * @cssproperty --bf-title-max-inline-size - The maximum inline size of the address bar.
 */
export class BrowserFrame extends HTMLElement {
  /** @type {HTMLAnchorElement | null} */
  #titleEl = null;

  /** @type {HTMLSpanElement | null} */
  #titleTextEl = null;

  constructor() {
    super();

    let shadowRoot = this.shadowRoot;

    if (!shadowRoot) {
      shadowRoot = this.attachShadow({ mode: 'open' });
      shadowRoot.adoptedStyleSheets = [stylesheet];
      shadowRoot.appendChild(template.content.cloneNode(true));
    }

    this.#titleEl = shadowRoot.querySelector('[part~="title"]');
    this.#titleTextEl = shadowRoot.querySelector('[part~="title-text"]');
  }

  static get observedAttributes() {
    return ['url', 'full-url', 'no-link'];
  }

  /**
   * Lifecycle method that is called when attributes are changed, added, removed, or replaced.
   *
   * @param {string} name - The name of the attribute.
   * @param {string | null} oldValue - The old value of the attribute.
   * @param {string | null} newValue - The new value of the attribute.
   */
  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) {
      return;
    }

    if (name === 'url' || name === 'full-url' || name === 'no-link') {
      this.#updateUrl(this.url);
    }
  }

  /**
   * The URL associated with the browser frame. Its host is displayed in
   * the address bar by default, which links to the full URL in a new tab
   * or window unless the `no-link` attribute is present.
   * The address bar is hidden if the URL is empty, invalid, or does not
   * use the HTTP or HTTPS protocol.
   *
   * @type {string}
   * @attribute
   * @reflect
   * @default ''
   */
  get url() {
    return this.getAttribute('url') ?? '';
  }

  set url(value) {
    if (value == null || value === '') {
      this.removeAttribute('url');
    } else {
      this.setAttribute('url', value);
    }
  }

  /**
   * Displays the full URL in the address bar instead of only the host.
   *
   * @type {boolean}
   * @attribute full-url
   * @reflect
   * @default false
   */
  get fullUrl() {
    return this.hasAttribute('full-url');
  }

  set fullUrl(value) {
    this.toggleAttribute('full-url', Boolean(value));
  }

  /**
   * Displays the address bar without making it a clickable link.
   *
   * @type {boolean}
   * @attribute no-link
   * @reflect
   * @default false
   */
  get noLink() {
    return this.hasAttribute('no-link');
  }

  set noLink(value) {
    this.toggleAttribute('no-link', Boolean(value));
  }

  /**
   * Removes the padding from the content container and clips overflowing
   * content, allowing the content to sit directly against the frame's edges.
   *
   * @type {boolean}
   * @attribute
   * @reflect
   * @default false
   */
  get flush() {
    return this.hasAttribute('flush');
  }

  set flush(value) {
    this.toggleAttribute('flush', Boolean(value));
  }

  /**
   * Lifecycle method that is called when the element is added to the DOM.
   */
  connectedCallback() {
    this.#upgradeProperty('url');
    this.#upgradeProperty('fullUrl');
    this.#upgradeProperty('noLink');
    this.#upgradeProperty('flush');
  }

  /**
   * Updates the browser frame's address bar.
   *
   * @param {string | null} value - The URL to display.
   */
  #updateUrl(value) {
    if (this.#titleEl == null || this.#titleTextEl == null) {
      return;
    }

    this.#titleEl.hidden = true;
    this.#titleTextEl.textContent = '';
    this.#titleEl.removeAttribute('href');
    this.#titleEl.removeAttribute('target');
    this.#titleEl.removeAttribute('rel');
    this.#titleEl.removeAttribute('title');

    if (!value) {
      return;
    }

    let url;

    try {
      url = new URL(value);
    } catch {
      return;
    }

    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
      return;
    }

    if (!this.noLink) {
      this.#titleEl.href = url.href;
      this.#titleEl.target = '_blank';
      this.#titleEl.rel = 'noopener noreferrer';
    }

    this.#titleTextEl.textContent = this.fullUrl ? url.href : url.host;
    this.#titleEl.title = url.href;
    this.#titleEl.hidden = false;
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
   * @param {'url' | 'fullUrl' | 'noLink' | 'flush'} prop - The property name to upgrade.
   */
  #upgradeProperty(prop) {
    const instance = /** @type {HTMLElement & Record<string, unknown>} */ (this);

    if (Object.prototype.hasOwnProperty.call(instance, prop)) {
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

    const tagName = prefix ? `${prefix}-browser-frame` : 'browser-frame';

    if (!registry.get(tagName)) {
      registry.define(tagName, this);
    }
  }
}
