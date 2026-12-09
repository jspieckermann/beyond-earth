import { Injectable, inject, signal } from '@angular/core';
import { Language, localized } from '../core/language';
import { CardPicture } from '../core/share-card';
import { BodyId, PlanetId, findBody } from './data/planets';
import { JOURNEY_TEXT } from './i18n';

export type ShareKind = 'kronkorken' | 'muenze' | 'alter';

/** UI state of one journey that several parts share. Provided per journey component. */
@Injectable()
export class JourneyUi {
  readonly factsOpen = signal(false);
  readonly creditsOpen = signal(false);
  /** The planet, Moon or Sun open in the close-up view. */
  readonly planet = signal<BodyId | null>(null);
  /** "Planeten in die Lücke" at Erde und Mond. */
  readonly planetsInGap = signal(false);
  /** The share dialog, which card it shows first and the picture above its sentence (age card: the planet). */
  readonly share = signal<{ kinds: readonly ShareKind[]; planet?: PlanetId; picture?: CardPicture | null } | null>(null);
  /** Brief highlight of the Earth marker (selecting the Earth in the solar system). */
  readonly earthFlash = signal(0);
  /** Degrees the turning Earth of the first stage stands at, so the other drawings of the Earth match it. */
  readonly earthTurn = signal(0);
  /** The language and texts of the journey, shared by its parts. */
  readonly lang = inject(Language).current;
  readonly text = localized(JOURNEY_TEXT);

  /** A body's name in the current language. */
  bodyName(id: BodyId): string {
    return findBody(id, undefined, this.lang()).name;
  }

  closeOverlays(): void {
    this.factsOpen.set(false);
    this.creditsOpen.set(false);
  }
}
