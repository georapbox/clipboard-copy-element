import { expect, fixture, fixtureCleanup, html, oneEvent, aTimeout } from '@open-wc/testing';
import sinon from 'sinon';
import { ClipboardCopy } from '../src/clipboard-copy.js';

ClipboardCopy.define();

describe('clipboard-copy', () => {
  afterEach(() => {
    document.getElementById('target-element')?.remove();
    fixtureCleanup();
    sinon.restore();
  });

  describe('definition', () => {
    it('does not redefine the custom element when it is already registered', () => {
      const defineSpy = sinon.spy(window.customElements, 'define');

      expect(() => ClipboardCopy.define()).to.not.throw();
      sinon.assert.notCalled(defineSpy);
    });

    it('registers the custom element with a prefix without redefining it', () => {
      class PrefixedClipboardCopy extends ClipboardCopy {}

      const defineSpy = sinon.spy(window.customElements, 'define');

      PrefixedClipboardCopy.define({ prefix: 'test' });

      expect(customElements.get('test-clipboard-copy')).to.equal(PrefixedClipboardCopy);
      sinon.assert.calledOnceWithExactly(defineSpy, 'test-clipboard-copy', PrefixedClipboardCopy);

      PrefixedClipboardCopy.define({ prefix: 'test' });

      sinon.assert.calledOnce(defineSpy);
    });

    it('registers the custom element in a custom registry', function () {
      let registry;

      try {
        registry = new CustomElementRegistry();
      } catch {
        // Skip browsers without support for scoped custom element registries.
        this.skip();
      }

      ClipboardCopy.define({ prefix: 'scoped', registry });

      expect(registry.get('scoped-clipboard-copy')).to.equal(ClipboardCopy);
      expect(customElements.get('scoped-clipboard-copy')).to.be.undefined;
    });
  });

  describe('styles', () => {
    it('shares the same stylesheet across instances', async () => {
      const first = await fixture(html`<clipboard-copy></clipboard-copy>`);
      const second = await fixture(html`<clipboard-copy></clipboard-copy>`);

      expect(first.shadowRoot.adoptedStyleSheets).to.have.lengthOf(1);
      expect(second.shadowRoot.adoptedStyleSheets).to.have.lengthOf(1);
      expect(first.shadowRoot.adoptedStyleSheets[0]).to.equal(second.shadowRoot.adoptedStyleSheets[0]);
    });
  });

  describe('accessibility', () => {
    it('passes accessibility test', async () => {
      const el = await fixture(html`
        <clipboard-copy>
          <span slot="copy">Copy to clipboard</span>
          <span slot="success">Copied successfully!</span>
          <span slot="error">Error copying</span>
        </clipboard-copy>
      `);

      await expect(el).to.be.accessible();
    });

    it('passes accessibility test with default slot content', async () => {
      const el = await fixture(html`<clipboard-copy></clipboard-copy>`);

      await expect(el).to.be.accessible();
    });

    it('passes accessibility test when disabled', async () => {
      const el = await fixture(html`<clipboard-copy disabled></clipboard-copy>`);

      await expect(el).to.be.accessible();
    });

    it('updates the internal button disabled state when disabled property changes', async () => {
      const el = await fixture(html`<clipboard-copy></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');

      expect(btn.disabled).to.be.false;

      el.disabled = true;
      expect(btn.disabled).to.be.true;

      el.disabled = false;
      expect(btn.disabled).to.be.false;
    });

    it('updates the internal button aria-disabled attribute when disabled property changes', async () => {
      const el = await fixture(html`<clipboard-copy></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');

      el.disabled = true;
      expect(btn.getAttribute('aria-disabled')).to.equal('true');

      el.disabled = false;
      expect(btn.getAttribute('aria-disabled')).to.equal('false');
    });
  });

  describe('properties - attributes', () => {
    // value
    it('reflects property "value" to attribute "value"', async () => {
      const el = await fixture(html`<clipboard-copy></clipboard-copy>`);

      el.value = 'foo';
      expect(el.getAttribute('value')).to.equal('foo');
    });

    it('reflects attribute "value" to property "value"', async () => {
      const el = await fixture(html`<clipboard-copy value="foo"></clipboard-copy>`);

      expect(el.value).to.equal('foo');
    });

    it('property value returns an empty string if not set', async () => {
      const el = await fixture(html`<clipboard-copy></clipboard-copy>`);

      expect(el.value).to.equal('');
    });

    // from
    it('reflects property "from" to attribute "from"', async () => {
      const el = await fixture(html`<clipboard-copy></clipboard-copy>`);

      el.from = '#foo';
      expect(el.getAttribute('from')).to.equal('#foo');
    });

    it('reflects attribute "from" to property "from"', async () => {
      const el = await fixture(html`<clipboard-copy from="#foo"></clipboard-copy>`);

      expect(el.from).to.equal('#foo');
    });

    it('property from returns an empty string if not set', async () => {
      const el = await fixture(html`<clipboard-copy></clipboard-copy>`);

      expect(el.from).to.equal('');
    });

    // disabled
    it('reflects property "disabled" to attribute "disabled"', async () => {
      const el = await fixture(html`<clipboard-copy></clipboard-copy>`);

      el.disabled = true;
      expect(el.getAttribute('disabled')).to.equal('');

      el.disabled = false;
      expect(el.getAttribute('disabled')).to.be.null;
    });

    it('reflects attribute "disabled" to property "disabled"', async () => {
      const el = await fixture(html`<clipboard-copy disabled></clipboard-copy>`);

      expect(el.disabled).to.be.true;
    });

    it('property disabled returns false if not set', async () => {
      const el = await fixture(html`<clipboard-copy></clipboard-copy>`);

      expect(el.disabled).to.be.false;
    });

    // feedbackDuration
    it('reflects property "feedbackDuration" to attribute "feedback-duration"', async () => {
      const el = await fixture(html`<clipboard-copy></clipboard-copy>`);

      el.feedbackDuration = 2000;
      expect(el.getAttribute('feedback-duration')).to.equal('2000');
    });

    it('reflects attribute "feedback-duration" to property "feedbackDuration"', async () => {
      const el = await fixture(html`<clipboard-copy feedback-duration="2000"></clipboard-copy>`);

      expect(el.feedbackDuration).to.equal(2000);
    });

    it('property feedbackDuration returns 1000 if not set', async () => {
      const el = await fixture(html`<clipboard-copy></clipboard-copy>`);

      expect(el.feedbackDuration).to.equal(1000);
    });

    it('property feedbackDuration returns 1000 if an invalid value is set', async () => {
      const el = await fixture(html`<clipboard-copy></clipboard-copy>`);

      el.feedbackDuration = 'invalid';
      expect(el.feedbackDuration).to.equal(1000);

      el.feedbackDuration = null;
      expect(el.feedbackDuration).to.equal(1000);

      el.feedbackDuration = undefined;
      expect(el.feedbackDuration).to.equal(1000);

      el.feedbackDuration = NaN;
      expect(el.feedbackDuration).to.equal(1000);
    });

    it('property feedbackDuration returns 1000 if an invalid attribute value is set', async () => {
      const el = await fixture(html`<clipboard-copy feedback-duration="invalid"></clipboard-copy>`);

      expect(el.feedbackDuration).to.equal(1000);
    });

    it('property feedbackDuration accepts zero as a valid value', async () => {
      const el = await fixture(html`<clipboard-copy></clipboard-copy>`);

      el.feedbackDuration = 0;
      expect(el.feedbackDuration).to.equal(0);
    });

    it('property feedbackDuration returns 1000 when the attribute is removed', async () => {
      const el = await fixture(html`<clipboard-copy feedback-duration="2000"></clipboard-copy>`);

      expect(el.feedbackDuration).to.equal(2000);

      el.removeAttribute('feedback-duration');
      expect(el.feedbackDuration).to.equal(1000);
    });
  });

  describe('slots', () => {
    it('should have "copy" slot', async () => {
      const el = await fixture(html`<clipboard-copy></clipboard-copy>`);
      const copySlot = el.shadowRoot.querySelector('slot[name="copy"]');

      expect(copySlot).to.exist;

      const span = document.createElement('span');
      span.setAttribute('slot', 'copy');
      span.textContent = 'Copy to clipboard';
      el.appendChild(span);

      expect(copySlot.assignedElements()).to.deep.equal([span]);
      expect(el).lightDom.to.equal('<span slot="copy">Copy to clipboard</span>');
    });

    it('should have "success" slot', async () => {
      const el = await fixture(html`<clipboard-copy></clipboard-copy>`);
      const successSlot = el.shadowRoot.querySelector('slot[name="success"]');

      expect(successSlot).to.exist;

      const span = document.createElement('span');
      span.setAttribute('slot', 'success');
      span.textContent = 'Copied successfully!';
      el.appendChild(span);

      expect(successSlot.assignedElements()).to.deep.equal([span]);
      expect(el).lightDom.to.equal('<span slot="success">Copied successfully!</span>');
    });

    it('should have "error" slot', async () => {
      const el = await fixture(html`<clipboard-copy></clipboard-copy>`);
      const errorSlot = el.shadowRoot.querySelector('slot[name="error"]');

      expect(errorSlot).to.exist;

      const span = document.createElement('span');
      span.setAttribute('slot', 'error');
      span.textContent = 'Error copying';
      el.appendChild(span);

      expect(errorSlot.assignedElements()).to.deep.equal([span]);
      expect(el).lightDom.to.equal('<span slot="error">Error copying</span>');
    });

    it('shows only the "copy" slot in the initial state', async () => {
      const el = await fixture(html`<clipboard-copy></clipboard-copy>`);
      const copySlot = el.shadowRoot.querySelector('slot[name="copy"]');
      const successSlot = el.shadowRoot.querySelector('slot[name="success"]');
      const errorSlot = el.shadowRoot.querySelector('slot[name="error"]');

      expect(copySlot).to.not.have.attribute('hidden');
      expect(successSlot).to.have.attribute('hidden');
      expect(errorSlot).to.have.attribute('hidden');
    });
  });

  describe('CSS Parts', () => {
    it('should have "button" CSS part', async () => {
      const el = await fixture(html`<clipboard-copy></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');

      expect(btn.getAttribute('part')).to.equal('button');
    });

    it('should have "button--success" CSS part after a successful copy operation', async () => {
      const el = await fixture(html`<clipboard-copy value="Text to copy"></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const successEvent = oneEvent(el, 'clipboard-copy-success');

      sinon.stub(navigator.clipboard, 'writeText').resolves();

      btn.click();
      await successEvent;

      expect(btn.part.contains('button')).to.be.true;
      expect(btn.part.contains('button--success')).to.be.true;
      expect(btn.part.contains('button--error')).to.be.false;
    });

    it('should have "button--error" CSS part after a failed copy operation', async () => {
      const el = await fixture(html`<clipboard-copy value="Text to copy"></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const errorEvent = oneEvent(el, 'clipboard-copy-error');

      sinon.stub(navigator.clipboard, 'writeText').rejects();

      btn.click();
      await errorEvent;

      expect(btn.part.contains('button')).to.be.true;
      expect(btn.part.contains('button--error')).to.be.true;
      expect(btn.part.contains('button--success')).to.be.false;
    });

    it('should have "button--disabled" CSS part when disabled', async () => {
      const el = await fixture(html`<clipboard-copy disabled></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');

      expect(btn.part.contains('button')).to.be.true;
      expect(btn.part.contains('button--disabled')).to.be.true;
    });

    it('updates "button--disabled" CSS part when disabled property changes', async () => {
      const el = await fixture(html`<clipboard-copy></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');

      expect(btn.part.contains('button--disabled')).to.be.false;

      el.disabled = true;
      expect(btn.part.contains('button--disabled')).to.be.true;

      el.disabled = false;
      expect(btn.part.contains('button--disabled')).to.be.false;
      expect(btn.part.contains('button')).to.be.true;
    });
  });

  describe('copy operation', () => {
    it('copies from "value" attribute', async () => {
      const copyValue = 'Text to copy from value';
      const el = await fixture(html`<clipboard-copy value="${copyValue}"></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const writeTextStub = sinon.stub(navigator.clipboard, 'writeText').resolves();

      btn.click();

      sinon.assert.calledOnceWithExactly(writeTextStub, copyValue);
    });

    it('copies value from input element', async () => {
      const copyValue = 'Text to copy from input value';
      const targetEl = document.createElement('input');

      targetEl.id = 'target-element';
      targetEl.type = 'text';
      targetEl.value = copyValue;
      document.body.appendChild(targetEl);

      const el = await fixture(html`<clipboard-copy from="#target-element"></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const writeTextStub = sinon.stub(navigator.clipboard, 'writeText').resolves();

      btn.click();

      sinon.assert.calledOnceWithExactly(writeTextStub, copyValue);
    });

    it('copies value from textarea element', async () => {
      const copyValue = 'Text to copy from textarea';
      const targetEl = document.createElement('textarea');

      targetEl.id = 'target-element';
      targetEl.value = copyValue;
      document.body.appendChild(targetEl);

      const el = await fixture(html`<clipboard-copy from="#target-element"></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const writeTextStub = sinon.stub(navigator.clipboard, 'writeText').resolves();

      btn.click();

      sinon.assert.calledOnceWithExactly(writeTextStub, copyValue);
    });

    it('copies href from anchor element', async () => {
      const copyValue = 'https://github.com/';
      const targetEl = document.createElement('a');

      targetEl.id = 'target-element';
      targetEl.href = copyValue;
      document.body.appendChild(targetEl);

      const el = await fixture(html`<clipboard-copy from="#target-element"></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const writeTextStub = sinon.stub(navigator.clipboard, 'writeText').resolves();

      btn.click();

      sinon.assert.calledOnceWithExactly(writeTextStub, copyValue);
    });

    it('copies textContent from div element', async () => {
      const copyValue = 'Text to copy from div element';
      const targetEl = document.createElement('div');

      targetEl.id = 'target-element';
      targetEl.textContent = copyValue;
      document.body.appendChild(targetEl);

      const el = await fixture(html`<clipboard-copy from="#target-element"></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const writeTextStub = sinon.stub(navigator.clipboard, 'writeText').resolves();

      btn.click();

      sinon.assert.calledOnceWithExactly(writeTextStub, copyValue);
    });

    it('copies the current value of a select element', async () => {
      const container = await fixture(html`
        <div>
          <select id="source">
            <option value="gr">Greece</option>
            <option value="it">Italy</option>
            <option value="fr">France</option>
          </select>
          <clipboard-copy from="#source"></clipboard-copy>
        </div>
      `);

      const el = container.querySelector('clipboard-copy');
      const select = container.querySelector('select');
      const btn = el.shadowRoot.querySelector('button');
      const writeTextStub = sinon.stub(navigator.clipboard, 'writeText').resolves();
      const successEvent = oneEvent(el, 'clipboard-copy-success');

      select.value = 'it';
      btn.click();

      await successEvent;

      sinon.assert.calledOnceWithExactly(writeTextStub, 'it');
    });

    it('copies the value of the first selected option from a multiple select element', async () => {
      const container = await fixture(html`
        <div>
          <select id="source" multiple>
            <option value="gr">Greece</option>
            <option value="it" selected>Italy</option>
            <option value="fr" selected>France</option>
          </select>
          <clipboard-copy from="#source"></clipboard-copy>
        </div>
      `);

      const el = container.querySelector('clipboard-copy');
      const btn = el.shadowRoot.querySelector('button');
      const writeTextStub = sinon.stub(navigator.clipboard, 'writeText').resolves();
      const successEvent = oneEvent(el, 'clipboard-copy-success');

      btn.click();

      await successEvent;

      sinon.assert.calledOnceWithExactly(writeTextStub, 'it');
    });

    it('gives precedence to "value" over "from" when both are provided', async () => {
      const copyValue = 'Text to copy from value';
      const targetEl = document.createElement('div');

      targetEl.id = 'target-element';
      targetEl.textContent = 'Text to copy from source element';
      document.body.appendChild(targetEl);

      const el = await fixture(html`<clipboard-copy value="${copyValue}" from="#target-element"></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const writeTextStub = sinon.stub(navigator.clipboard, 'writeText').resolves();
      const successEvent = oneEvent(el, 'clipboard-copy-success');

      btn.click();
      await successEvent;

      sinon.assert.calledOnceWithExactly(writeTextStub, copyValue);
    });

    it('copies from the source element when "value" is empty', async () => {
      const copyValue = 'Text to copy from source element';
      const targetEl = document.createElement('div');

      targetEl.id = 'target-element';
      targetEl.textContent = copyValue;
      document.body.appendChild(targetEl);

      const el = await fixture(html`<clipboard-copy value="" from="#target-element"></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const writeTextStub = sinon.stub(navigator.clipboard, 'writeText').resolves();
      const successEvent = oneEvent(el, 'clipboard-copy-success');

      btn.click();
      await successEvent;

      sinon.assert.calledOnceWithExactly(writeTextStub, copyValue);
    });

    it('does not copy when the source element does not exist', async () => {
      const el = await fixture(html`<clipboard-copy from="#does-not-exist"></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const writeTextStub = sinon.stub(navigator.clipboard, 'writeText').resolves();

      btn.click();

      sinon.assert.notCalled(writeTextStub);
    });

    it('does not copy when neither "value" nor "from" is provided', async () => {
      const el = await fixture(html`<clipboard-copy></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const writeTextStub = sinon.stub(navigator.clipboard, 'writeText').resolves();

      btn.click();

      sinon.assert.notCalled(writeTextStub);
    });

    it('does not copy when the component is disabled', async () => {
      const el = await fixture(html`<clipboard-copy value="Text to copy" disabled></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const writeTextStub = sinon.stub(navigator.clipboard, 'writeText').resolves();

      btn.click();

      sinon.assert.notCalled(writeTextStub);
    });

    it('copies when the component is re-enabled', async () => {
      const copyValue = 'Text to copy';
      const el = await fixture(html`<clipboard-copy value="${copyValue}" disabled></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const writeTextStub = sinon.stub(navigator.clipboard, 'writeText').resolves();

      btn.click();
      sinon.assert.notCalled(writeTextStub);

      el.disabled = false;

      const successEvent = oneEvent(el, 'clipboard-copy-success');

      btn.click();
      await successEvent;

      sinon.assert.calledOnceWithExactly(writeTextStub, copyValue);
    });

    it('does not perform additional copy operations while success feedback is displayed', async () => {
      const el = await fixture(html`<clipboard-copy value="Text to copy"></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const writeTextStub = sinon.stub(navigator.clipboard, 'writeText').resolves();
      const successEvent = oneEvent(el, 'clipboard-copy-success');

      btn.click();
      await successEvent;

      btn.click();

      sinon.assert.calledOnce(writeTextStub);
    });

    it('does not perform additional copy operations while error feedback is displayed', async () => {
      const el = await fixture(html`<clipboard-copy value="Text to copy"></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const writeTextStub = sinon.stub(navigator.clipboard, 'writeText').rejects(new Error('Copy failed'));
      const errorEvent = oneEvent(el, 'clipboard-copy-error');

      btn.click();
      await errorEvent;

      btn.click();

      sinon.assert.calledOnce(writeTextStub);
    });

    it('copies from a source element within the same shadow root', async () => {
      const copyValue = 'Text to copy from shadow DOM';
      const host = await fixture(html`<div></div>`);
      const shadowRoot = host.attachShadow({ mode: 'open' });

      shadowRoot.innerHTML = `
        <input id="source" type="text" value="${copyValue}">
        <clipboard-copy from="#source"></clipboard-copy>
      `;

      const el = shadowRoot.querySelector('clipboard-copy');
      const btn = el.shadowRoot.querySelector('button');
      const writeTextStub = sinon.stub(navigator.clipboard, 'writeText').resolves();
      const successEvent = oneEvent(el, 'clipboard-copy-success');

      btn.click();
      await successEvent;

      sinon.assert.calledOnceWithExactly(writeTextStub, copyValue);
    });

    it('does not copy from a source element outside the enclosing shadow root', async () => {
      const container = await fixture(html`
        <div>
          <input id="source" type="text" value="Text outside shadow DOM" />
          <div id="host"></div>
        </div>
      `);

      const host = container.querySelector('#host');
      const shadowRoot = host.attachShadow({ mode: 'open' });

      shadowRoot.innerHTML = `
        <clipboard-copy from="#source"></clipboard-copy>
      `;

      const el = shadowRoot.querySelector('clipboard-copy');
      const btn = el.shadowRoot.querySelector('button');
      const writeTextStub = sinon.stub(navigator.clipboard, 'writeText').resolves();

      btn.click();

      sinon.assert.notCalled(writeTextStub);
    });
  });

  describe('custom events', () => {
    it('fires "clipboard-copy-success" with detail containing the copied value', async () => {
      const copyValue = 'Text to copy from value';
      const el = await fixture(html`<clipboard-copy value="${copyValue}"></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const successEvent = oneEvent(el, 'clipboard-copy-success');

      sinon.stub(navigator.clipboard, 'writeText').resolves();

      btn.click();
      const event = await successEvent;

      expect(event).to.be.an.instanceOf(CustomEvent);
      expect(event.detail).to.deep.equal({ value: copyValue });
    });

    it('fires "clipboard-copy-error" with detail containing the encountered error', async () => {
      const el = await fixture(html`<clipboard-copy value="Text to copy"></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const error = new Error('Copy failed');
      const errorEvent = oneEvent(el, 'clipboard-copy-error');

      sinon.stub(navigator.clipboard, 'writeText').rejects(error);

      btn.click();

      const event = await errorEvent;

      expect(event).to.be.an.instanceOf(CustomEvent);
      expect(event.detail).to.deep.equal({ error });
      expect(event.detail.error).to.equal(error);
    });

    it('fires "clipboard-copy-success" as a bubbling, composed and non-cancelable event', async () => {
      const el = await fixture(html`<clipboard-copy value="Text to copy"></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const successEvent = oneEvent(el.parentElement, 'clipboard-copy-success');

      sinon.stub(navigator.clipboard, 'writeText').resolves();

      btn.click();
      const event = await successEvent;

      expect(event.bubbles).to.be.true;
      expect(event.composed).to.be.true;
      expect(event.cancelable).to.be.false;
    });

    it('fires "clipboard-copy-error" as a bubbling, composed and non-cancelable event', async () => {
      const el = await fixture(html`<clipboard-copy value="Text to copy"></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const errorEvent = oneEvent(el.parentElement, 'clipboard-copy-error');

      sinon.stub(navigator.clipboard, 'writeText').rejects(new Error('Copy failed'));

      btn.click();

      const event = await errorEvent;

      expect(event.bubbles).to.be.true;
      expect(event.composed).to.be.true;
      expect(event.cancelable).to.be.false;
    });

    it('does not fire custom events when the component is disabled', async () => {
      const el = await fixture(html`<clipboard-copy value="Text to copy" disabled></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const successSpy = sinon.spy();
      const errorSpy = sinon.spy();

      sinon.stub(navigator.clipboard, 'writeText').resolves();

      el.addEventListener('clipboard-copy-success', successSpy);
      el.addEventListener('clipboard-copy-error', errorSpy);

      btn.click();
      await Promise.resolve();

      sinon.assert.notCalled(successSpy);
      sinon.assert.notCalled(errorSpy);
    });

    it('does not fire custom events when the source element does not exist', async () => {
      const el = await fixture(html`<clipboard-copy from="#does-not-exist"></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const successSpy = sinon.spy();
      const errorSpy = sinon.spy();

      sinon.stub(navigator.clipboard, 'writeText').resolves();

      el.addEventListener('clipboard-copy-success', successSpy);
      el.addEventListener('clipboard-copy-error', errorSpy);

      btn.click();
      await Promise.resolve();

      sinon.assert.notCalled(successSpy);
      sinon.assert.notCalled(errorSpy);
    });
  });

  describe('feedback duration', () => {
    it('shows success feedback and restores the initial state after the timeout', async () => {
      const FEEDBACK_DURATION = 100;
      const el = await fixture(
        html`<clipboard-copy value="Text to copy" feedback-duration="${FEEDBACK_DURATION}"></clipboard-copy>`
      );
      const btn = el.shadowRoot.querySelector('button');
      const copySlot = el.shadowRoot.querySelector('slot[name="copy"]');
      const successSlot = el.shadowRoot.querySelector('slot[name="success"]');
      const errorSlot = el.shadowRoot.querySelector('slot[name="error"]');

      sinon.stub(navigator.clipboard, 'writeText').resolves();
      const successEvent = oneEvent(el, 'clipboard-copy-success');

      btn.click();
      await successEvent;

      expect(successSlot).to.not.have.attribute('hidden');
      expect(errorSlot).to.have.attribute('hidden');
      expect(copySlot).to.have.attribute('hidden');
      expect(btn.part.contains('button--success')).to.be.true;

      await aTimeout(FEEDBACK_DURATION + 100);

      expect(successSlot).to.have.attribute('hidden');
      expect(errorSlot).to.have.attribute('hidden');
      expect(copySlot).to.not.have.attribute('hidden');
      expect(btn.part.contains('button--success')).to.be.false;
      expect(btn.part.contains('button')).to.be.true;
    });

    it('shows error feedback and restores the initial state after the timeout', async () => {
      const FEEDBACK_DURATION = 100;
      const el = await fixture(
        html`<clipboard-copy value="Text to copy" feedback-duration="${FEEDBACK_DURATION}"></clipboard-copy>`
      );
      const btn = el.shadowRoot.querySelector('button');
      const copySlot = el.shadowRoot.querySelector('slot[name="copy"]');
      const successSlot = el.shadowRoot.querySelector('slot[name="success"]');
      const errorSlot = el.shadowRoot.querySelector('slot[name="error"]');

      sinon.stub(navigator.clipboard, 'writeText').rejects();
      const errorEvent = oneEvent(el, 'clipboard-copy-error');

      btn.click();
      await errorEvent;

      expect(successSlot).to.have.attribute('hidden');
      expect(errorSlot).to.not.have.attribute('hidden');
      expect(copySlot).to.have.attribute('hidden');
      expect(btn.part.contains('button--error')).to.be.true;

      await aTimeout(FEEDBACK_DURATION + 100);

      expect(successSlot).to.have.attribute('hidden');
      expect(errorSlot).to.have.attribute('hidden');
      expect(copySlot).to.not.have.attribute('hidden');
      expect(btn.part.contains('button--error')).to.be.false;
      expect(btn.part.contains('button')).to.be.true;
    });

    it('allows additional copy operations after the feedback duration expires', async () => {
      const FEEDBACK_DURATION = 100;
      const el = await fixture(
        html`<clipboard-copy value="Text to copy" feedback-duration="${FEEDBACK_DURATION}"></clipboard-copy>`
      );
      const btn = el.shadowRoot.querySelector('button');
      const writeTextStub = sinon.stub(navigator.clipboard, 'writeText').resolves();
      const successEvent = oneEvent(el, 'clipboard-copy-success');

      btn.click();
      await successEvent;

      sinon.assert.calledOnce(writeTextStub);

      await aTimeout(FEEDBACK_DURATION + 100);

      const nextSuccessEvent = oneEvent(el, 'clipboard-copy-success');

      btn.click();
      await nextSuccessEvent;

      sinon.assert.calledTwice(writeTextStub);
    });

    it('does not show success feedback when feedbackDuration is zero', async () => {
      const copyValue = 'Text to copy';
      const el = await fixture(html`<clipboard-copy value="${copyValue}" feedback-duration="0"></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const copySlot = el.shadowRoot.querySelector('slot[name="copy"]');
      const successSlot = el.shadowRoot.querySelector('slot[name="success"]');
      const errorSlot = el.shadowRoot.querySelector('slot[name="error"]');

      const writeTextStub = sinon.stub(navigator.clipboard, 'writeText').resolves();
      const successEvent = oneEvent(el, 'clipboard-copy-success');

      btn.click();

      const event = await successEvent;

      sinon.assert.calledOnceWithExactly(writeTextStub, copyValue);
      expect(event.detail).to.deep.equal({ value: copyValue });

      expect(copySlot).to.not.have.attribute('hidden');
      expect(successSlot).to.have.attribute('hidden');
      expect(errorSlot).to.have.attribute('hidden');
      expect(btn.part.contains('button')).to.be.true;
      expect(btn.part.contains('button--success')).to.be.false;
      expect(btn.part.contains('button--error')).to.be.false;
    });

    it('does not show error feedback when feedbackDuration is zero', async () => {
      const copyValue = 'Text to copy';
      const el = await fixture(html`<clipboard-copy value="${copyValue}" feedback-duration="0"></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const copySlot = el.shadowRoot.querySelector('slot[name="copy"]');
      const successSlot = el.shadowRoot.querySelector('slot[name="success"]');
      const errorSlot = el.shadowRoot.querySelector('slot[name="error"]');

      const error = new Error('Copy failed');
      const writeTextStub = sinon.stub(navigator.clipboard, 'writeText').rejects(error);
      const errorEvent = oneEvent(el, 'clipboard-copy-error');

      btn.click();

      const event = await errorEvent;

      sinon.assert.calledOnceWithExactly(writeTextStub, copyValue);
      expect(event.detail).to.deep.equal({ error });

      expect(copySlot).to.not.have.attribute('hidden');
      expect(successSlot).to.have.attribute('hidden');
      expect(errorSlot).to.have.attribute('hidden');
      expect(btn.part.contains('button')).to.be.true;
      expect(btn.part.contains('button--success')).to.be.false;
      expect(btn.part.contains('button--error')).to.be.false;
    });

    it('allows additional copy operations without waiting when feedbackDuration is zero', async () => {
      const copyValue = 'Text to copy';
      const el = await fixture(html`<clipboard-copy value="${copyValue}" feedback-duration="0"></clipboard-copy>`);
      const btn = el.shadowRoot.querySelector('button');
      const writeTextStub = sinon.stub(navigator.clipboard, 'writeText').resolves();
      const successEvent = oneEvent(el, 'clipboard-copy-success');

      btn.click();
      await successEvent;

      sinon.assert.calledOnceWithExactly(writeTextStub, copyValue);

      const nextSuccessEvent = oneEvent(el, 'clipboard-copy-success');

      btn.click();
      await nextSuccessEvent;

      sinon.assert.calledTwice(writeTextStub);
    });
  });
});
