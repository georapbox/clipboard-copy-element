import { expect, fixture, fixtureCleanup, html } from '@open-wc/testing';
import { ClipboardCopy } from '../src/clipboard-copy.js';

describe('clipboard-copy upgrading', () => {
  afterEach(() => {
    fixtureCleanup();
  });

  it('preserves properties set before the custom element is defined', async () => {
    const container = await fixture(html`<div></div>`);

    // The element must not be registered yet.
    expect(customElements.get('clipboard-copy')).to.be.undefined;

    const el = document.createElement('clipboard-copy');

    // Set the property before upgrading.
    el.value = 'test';
    el.from = '#test';
    el.disabled = true;
    el.feedbackDuration = 1000;

    // Register and explicitly upgrade the detached element.
    ClipboardCopy.define();
    customElements.upgrade(el);

    // Connect the element so connectedCallback runs.
    container.appendChild(el);

    expect(el.getAttribute('value')).to.equal('test');
    expect(el.getAttribute('from')).to.equal('#test');
    expect(el.getAttribute('disabled')).to.equal('');
    expect(el.getAttribute('feedback-duration')).to.equal('1000');
  });
});
