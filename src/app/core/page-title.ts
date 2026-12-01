import { EnvironmentProviders, Service, effect, inject, makeEnvironmentProviders, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { APP_NAME } from './i18n';
import { Lang, Language } from './language';

/** A page's name in a language; routes put it in their data as `pageName`. */
export type PageName = (lang: Lang) => string;

export const isPageName = (value: unknown): value is PageName => typeof value === 'function';

/** "<page> · <app>" in a language, or the app name alone for the home screen. */
export function documentTitle(lang: Lang, name: PageName | null): string {
  return name ? `${name(lang)} · ${APP_NAME[lang]}` : APP_NAME[lang];
}

/** Sets the document title from the route's `pageName` and sets it again when the language changes. */
@Service()
export class LocalizedTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly lang = inject(Language).current;
  private readonly name = signal<PageName | null>(null);

  constructor() {
    super();
    effect(() => this.title.setTitle(documentTitle(this.lang(), this.name())));
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    let route = snapshot.root;
    let name: PageName | null = null;
    for (;;) {
      const candidate: unknown = route.data['pageName'];
      if (isPageName(candidate)) {
        name = candidate;
      }
      const next = route.firstChild;
      if (!next) {
        break;
      }
      route = next;
    }
    this.name.set(name);
    this.title.setTitle(documentTitle(this.lang(), name));
  }
}

/** Use the localized document titles. */
export function provideLocalizedTitles(): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: TitleStrategy, useExisting: LocalizedTitleStrategy }]);
}
