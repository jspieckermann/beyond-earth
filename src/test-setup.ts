// Unit tests run in German unless a test chooses otherwise: the browser in jsdom prefers German.
// (Tests for English set the language on the `Language` service or provide `PREFERRED_LANGUAGES`.)
Object.defineProperty(globalThis.navigator, 'languages', { configurable: true, get: () => ['de-DE', 'de'] });
Object.defineProperty(globalThis.navigator, 'language', { configurable: true, get: () => 'de-DE' });
