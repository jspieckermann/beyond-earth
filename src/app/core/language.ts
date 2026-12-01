import { DOCUMENT, InjectionToken, Service, Signal, computed, effect, inject, signal } from '@angular/core';
import { LocalStore } from './local-store';

/** The two languages of the app. */
export type Lang = 'de' | 'en';

export const LANGUAGES: readonly Lang[] = ['de', 'en'];

export const LANGUAGE_KEY = 'be.language.v1';

/** The browser's preferred languages, most preferred first. Injected so that tests can choose them. */
export const PREFERRED_LANGUAGES = new InjectionToken<readonly string[]>('PREFERRED_LANGUAGES', {
  providedIn: 'root',
  factory: () => {
    const nav = globalThis.navigator as Navigator | undefined;
    return nav?.languages?.length ? nav.languages : nav?.language ? [nav.language] : [];
  },
});

export const isLang = (value: unknown): value is Lang => value === 'de' || value === 'en';

/**
 * The language for a first visit: the first of German or English in the browser's list wins,
 * so German when it comes before English or English is missing; English when neither is there.
 */
export function detectLanguage(preferred: readonly string[]): Lang {
  for (const tag of preferred) {
    const primary = tag.toLowerCase().split(/[-_]/)[0];
    if (isLang(primary)) {
      return primary;
    }
  }
  return 'en';
}

/**
 * The language the app is shown in. A stored choice wins over the browser's languages;
 * the document's `lang` follows the language at once.
 */
@Service()
export class Language {
  private readonly store = inject(LocalStore);
  private readonly document = inject(DOCUMENT);
  private readonly state = signal<Lang>(this.initial());

  readonly current = this.state.asReadonly();

  constructor() {
    effect(() => {
      this.document.documentElement.lang = this.state();
    });
  }

  set(lang: Lang): void {
    this.state.set(lang);
    this.store.write(LANGUAGE_KEY, lang);
  }

  private initial(): Lang {
    const stored = this.store.read(LANGUAGE_KEY);
    return isLang(stored) ? stored : detectLanguage(inject(PREFERRED_LANGUAGES));
  }
}

/** The catalog of the current language, as a signal. Call in an injection context. */
export function localized<T>(catalogs: Readonly<Record<Lang, T>>): Signal<T> {
  const lang = inject(Language).current;
  return computed(() => catalogs[lang()]);
}
