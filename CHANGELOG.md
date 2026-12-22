# CHANGELOG

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Breaking Changes

- **Explicit Package Exports**: Added a formal `exports` map to `package.json`.
  - **Supported entry points**: `@georapbox/clipboard-copy-element`, `@georapbox/clipboard-copy-element/define`, and `@georapbox/clipboard-copy-element/custom-elements.json`.
  - **Impact**: Direct imports from internal paths (e.g., `@georapbox/clipboard-copy-element/dist/...`) are no longer part of the supported public API and may fail in environments that enforce package exports.
- **Updated Registration API**: Replaced the static `defineCustomElement()` method with `define()`, which accepts an optional configuration object instead of a tag name string.
  - **Action Required**: Replace `ClipboardCopy.defineCustomElement()` with `ClipboardCopy.define()`.
  - Custom tag names are now configured using the `prefix` option (e.g., `ClipboardCopy.define({ prefix: 'my' })` registers `<my-clipboard-copy>`).
- **Scoped Source Resolution**: The `from` selector is now resolved within the same document or shadow root as the component.
  - **Impact**: The component can now copy content from elements within its enclosing shadow root. When used inside a shadow root, it no longer searches the outer document for source elements.

### Added

- Added support for disabling visual feedback by setting `feedbackDuration` (`feedback-duration`) to `0`. Copy operations and custom events continue to work normally, without displaying success or error feedback or preventing subsequent copy operations during a feedback period.
- Added support for copying the current value of select elements. For select elements with multiple selections, only the value of the first selected option is copied, following the native `HTMLSelectElement.value` behavior.
- Added support for registering the custom element in a specified `CustomElementRegistry` through the `registry` option of the `define()` method.
- Added a dedicated `/define` entry point for automatic registration of the custom element with its default tag name.
- Added Custom Elements Manifest (CEM) support via `@custom-elements-manifest/analyzer` for improved tooling and editor integration.
- Added the `customElements` metadata field in `package.json`.
- Added scripts for building and deploying the documentation to GitHub Pages.
- Added a `format:check` script for verifying code formatting.
- Added a pre-commit Git hook for linting and formatting checks.

### Changed

- Changed the default content of the `success` slot from `"Copied!"` to `"Copied"`.
- Modernized the internal implementation and event dispatching logic.
- Updated the build and publishing process to generate production bundles, TypeScript declarations, and the Custom Elements Manifest before packaging.
- Updated pre-publish checks to include linting, formatting validation, and testing.
- Introduced an explicit allowlist for dependency installation scripts.
- Updated development dependencies.
- Reorganized the test suite into descriptive groups and expanded coverage of registration, accessibility, properties, attributes, slots, CSS parts, custom events, copy operations, and feedback duration.
- Replaced Clipboard API spies with stubs to avoid writing to the system clipboard during tests and reduce dependence on browser clipboard permissions.
- Declared minimum development environment requirements (Node.js >= 24 and npm >= 11.17.0) using `devEngines` in `package.json`.

### Fixed

- Fixed `feedbackDuration` validation to fall back to the default duration of 1000 milliseconds when negative or non-finite values are provided.

### Documentation

- Improved JSDoc descriptions for properties, attributes, slots, CSS parts, and custom events.
- Updated the README to document the new registration API and package entry points.
- Expanded usage examples to demonstrate copying directly provided values, copying content from other elements, and customizing feedback through named slots.
- Documented Clipboard API security requirements and custom event propagation behavior.
- Redesigned the interactive demos to clearly identify source values and paste destinations, and added examples for select elements, custom feedback, feedback duration, and the disabled state.
- Updated development setup instructions.

## [3.0.2] - 2024-08-22

### Added

- Added type definitions for TypeScript.

### Changed

- Replaced Parcel with esbuild for bundling.
- Migrated ESLint to flat configuration.
- Adopted Prettier for code formatting.
- Updated development dependencies.

## [3.0.1] - 2023-08-22

### Fixed

- Cleared the feedback duration timeout and restored the initial visual state when the component is disconnected from the DOM.

## 3.0.0 - 2023-08-03

### Breaking Changes

- Removed the `clipboard-copy:click` event.
- Removed the `button` slot.
- Renamed the `clipboard-copy:success` event to `clipboard-copy-success`.
- Renamed the `clipboard-copy:error` event to `clipboard-copy-error`.
- Renamed the `button-content` slot to `copy`.

### Added

- Added `success` and `error` slots to customize feedback displayed after successful and failed copy operations.
- Added `button--success` and `button--error` CSS parts to style the button during success and error feedback.

### Changed

- Updated development dependencies.

## 2.0.0 - 2022-11-18

### Breaking Changes

- Only minified production builds are included in the `dist` folder.

### Changed

- Refactored the internal implementation to use private class fields.
- Replaced Rollup with Parcel for bundling.
- Updated development dependencies.

## 1.0.2 - 2022-07-26

### Changed

- Extended custom event tests to verify `event.detail` values.
- Updated development dependencies.

### Documentation

- Updated the Events section of the README.

## 1.0.1 - 2022-06-27

### Changed

- Set `composed: true` for all dispatched events, allowing them to propagate across shadow DOM boundaries.

## 1.0.0 - 2022-04-11

- Initial release.

[unreleased]: https://github.com/georapbox/clipboard-copy-element/compare/v3.0.2...HEAD
[3.0.2]: https://github.com/georapbox/clipboard-copy-element/compare/v3.0.1...v3.0.2
[3.0.1]: https://github.com/georapbox/clipboard-copy-element/releases/tag/v3.0.1
