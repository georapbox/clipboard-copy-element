[![npm version](https://img.shields.io/npm/v/@georapbox/clipboard-copy-element.svg)](https://www.npmjs.com/package/@georapbox/clipboard-copy-element)
[![npm license](https://img.shields.io/npm/l/@georapbox/clipboard-copy-element.svg)](https://www.npmjs.com/package/@georapbox/clipboard-copy-element)

[demo]: https://georapbox.github.io/clipboard-copy-element/
[license]: ./LICENSE
[changelog]: ./CHANGELOG.md

# &lt;clipboard-copy&gt;

A custom element for copying text to the clipboard using the [Clipboard API](https://developer.mozilla.org/docs/Web/API/Clipboard_API). Supports copying a directly provided value or content from another element, with customizable visual feedback for successful and failed operations.

[API documentation](#api) &bull; [Demo][demo]

## Installation

```sh
npm install @georapbox/clipboard-copy-element
```

## Registration

The package exports the element class without registering it by default.

### Manual registration

```js
import { ClipboardCopy } from '@georapbox/clipboard-copy-element';

ClipboardCopy.define();
```

The element is registered only if its tag name is not already defined in the specified registry.

#### Registration options

The static `define()` method accepts an optional configuration object:

| Option | Type | Default | Description |
| ------ | ---- | ------- | ----------- |
| `prefix` | `string` | `""` | Prefix to prepend to the default tag name. |
| `registry` | `CustomElementRegistry` | `globalThis.customElements` | The registry in which to define the element. |

Alternatively, to register the element with a custom tag name prefix:

```js
ClipboardCopy.define({ prefix: 'my' });
// Registers <my-clipboard-copy>
```

### Automatic registration

Import the `/define` entry point to automatically register the element with its default tag name.

```js
import '@georapbox/clipboard-copy-element/define';
```

## Usage

Once registered, use the custom element in your HTML:

### Copy a directly provided value

```html
<clipboard-copy value="Text to copy"></clipboard-copy>
```

### Copy content from another element

Use the `from` attribute with a CSS selector to identify the source element.

```html
<p id="source">Text to copy</p>
<clipboard-copy from="#source"></clipboard-copy>
```

The selector is resolved within the same document or shadow root as the component. When used inside a shadow root, the component does not search for elements outside that shadow root.

### Customize feedback

Use the named slots to customize the button content for each state.

```html
<clipboard-copy value="Text to copy">
  <span slot="copy">Copy text</span>
  <span slot="success">Text copied</span>
  <span slot="error">Copy failed</span>
</clipboard-copy>
```

The Clipboard API requires a secure context, such as HTTPS or localhost. Clipboard access may also be subject to browser-specific restrictions.

## Styling

The component uses native button styling by default. Its appearance can be customized using [CSS parts](#css-parts).

```css
clipboard-copy::part(button) {
  /* Default button styles */
}

clipboard-copy::part(button--success) {
  /* Success state */
}

clipboard-copy::part(button--error) {
  /* Error state */
}

clipboard-copy::part(button--disabled) {
  /* Disabled state */
}
```

## API

### Properties and attributes

All properties reflect their corresponding HTML attributes. When only one name is listed, the property and attribute share the same name.

| Property / Attribute | Type | Default | Description |
| -------------------- | ---- | ------- | ----------- |
| `value` | `string` | `''` | The text to copy to the clipboard. Takes precedence over `from` when a non-empty value is provided. |
| `from` | `string` | `''` | A CSS selector identifying the source element from which to copy content. Used when `value` is empty. The selector is resolved within the same document or shadow root as the component. For input, textarea, and select elements, copies their current value. For select elements with multiple selections, copies the value of the first selected option. For anchor elements with an `href` attribute, copies their resolved URL. For all other elements, copies their text content. |
| `disabled` | `boolean` | `false` | Disables the component, preventing the user from triggering a copy operation. |
| `feedbackDuration`<br>`feedback-duration` | `number` | `1000` | The duration, in milliseconds, for which success or error feedback is displayed before the button returns to its initial state. Clicking the button while feedback is displayed has no effect. Set to `0` to disable visual feedback. Invalid, negative, or non-finite values fall back to the default duration. |

### Slots

| Name | Default | Description |
| ---- | ------- | ----------- |
| `copy` | `'Copy'` | Content displayed inside the button in its initial state. |
| `success` | `'Copied'` | Content displayed inside the button after a successful copy operation. |
| `error` | `'Failed'` | Content displayed inside the button after a failed copy operation. |

### CSS Parts

| Name | Description |
| ---- | ----------- |
| `button` | The internal button that triggers the copy operation. |
| `button--success` | The internal button while success feedback is displayed. |
| `button--error` | The internal button while error feedback is displayed. |
| `button--disabled` | The internal button when the component is disabled. |

### Methods

| Name | Type | Description | Arguments |
| ---- | ---- | ----------- | --------- |
| `define` | Static | Registers the custom element in the specified registry, unless already defined. | `options?: { prefix?: string, registry?: CustomElementRegistry }` |

### Events

| Name | Type | Description | Event detail |
| ---- | ---- | ----------- | ------------ |
| `clipboard-copy-success` | `CustomEvent` | Dispatched after text has been successfully copied to the clipboard. | `{ value: string }` |
| `clipboard-copy-error` | `CustomEvent` | Dispatched when an error occurs during the copy operation. | `{ error: unknown }` |

All events bubble, cross shadow DOM boundaries (`composed: true`), and are non-cancelable.

## Changelog

For API updates and breaking changes, check the [CHANGELOG][changelog].

## Development setup

### Prerequisites

The project requires Node.js and npm. It is recommended to use [nvm](https://github.com/nvm-sh/nvm) to manage Node.js versions.

To use the version specified in the `.nvmrc` file:

```sh
nvm use
```

### Install dependencies

Install the project dependencies by running the following command.

```sh
npm install
```

### Build for development

Watch for changes and start a development server by running the following command.

```sh
npm start
```

### Linting

Lint the code by running the following command.

```sh
npm run lint
```

### Testing

The tests use Playwright to run in real browsers. Install the required browser binaries if they are not already installed:

```sh
npx playwright install
```

Run the tests using any of the following commands:

```sh
npm test
npm run test:watch # watch mode
```

### Build for production

Create a production build by running the following command.

```sh
npm run build
```

### Git hooks

This repository includes a pre-commit hook that runs linting and formatting checks before each commit.

To enable the hook, run the following command from the repository root:

```sh
git config --local core.hooksPath .githooks
```

This configuration only needs to be applied once per clone and does not affect other repositories.

To verify that the hook is enabled, run:

```sh
git config --local --get core.hooksPath
```

To disable the hook, run:

```sh
git config --local --unset core.hooksPath
```

## License

[MIT License][license]
