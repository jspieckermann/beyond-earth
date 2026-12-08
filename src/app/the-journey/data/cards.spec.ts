import { catalogProblems } from '../../core/catalog-check';
import { MODULE_IDS } from '../../core/models';
import { SKY_MODULES } from '../../home/data/modules';
import { JOURNEY_TEXT } from '../i18n';
import { CARDS, PICTURE_IDS, cardIndex, cardLink } from './cards';
import shots from './shots.json';

const sizes = shots as Record<string, { width: number; height: number }>;

describe('Die Reise: cards and pictures', () => {
  it('has seven cards: the modules A to F in order, starting at `/reise`, and the closing card', () => {
    expect(CARDS.map((c) => c.kind)).toEqual(['module', 'module', 'module', 'module', 'module', 'module', 'closing']);
    expect(CARDS.filter((c) => c.module).map((c) => c.module)).toEqual([...MODULE_IDS]);
    expect(CARDS.map(cardLink)).toEqual([
      '/reise',
      '/reise/lichtgeschwindigkeit',
      '/reise/galaktisches-jahr',
      '/reise/zeitmaschine',
      '/reise/das-unsichtbare',
      '/reise/augen-im-all',
      '/reise/heute-nacht',
    ]);
  });

  it('dives into each module at its own address', () => {
    for (const card of CARDS.filter((c) => c.module)) {
      const module = SKY_MODULES.find((m) => m.id === card.module);
      expect(card.slug).toBe(card.module === 'A' ? '' : module?.slug);
      expect(card.target).toBe(`/module/${module?.slug}`);
    }
    expect(CARDS[5].target).toBe('/module/augen-im-all');
    expect(CARDS[5].pictures).toEqual(['f-start', 'f-klippen']);
    expect(CARDS[6].target).toBe('/heute-nacht');
  });

  it('finds cards by their address part', () => {
    expect(cardIndex(undefined)).toBe(0);
    expect(cardIndex('zeitmaschine')).toBe(3);
    expect(cardIndex('irgendwas')).toBe(-1);
  });

  it('uses every picture once and has all four files of each in the manifest', () => {
    expect(CARDS.flatMap((c) => c.pictures).sort()).toEqual([...PICTURE_IDS].sort());
    for (const id of PICTURE_IDS) {
      for (const lang of ['de', 'en']) {
        const phone = sizes[`${lang}/${id}-phone.webp`];
        const desktop = sizes[`${lang}/${id}-desktop.webp`];
        expect(phone, `${lang} ${id} phone`).toBeTruthy();
        expect(desktop, `${lang} ${id} desktop`).toBeTruthy();
        expect(phone.height, `${lang} ${id} phone is portrait`).toBeGreaterThan(phone.width);
        expect(desktop.width, `${lang} ${id} desktop is landscape`).toBeGreaterThan(desktop.height);
      }
    }
    expect(Object.keys(sizes)).toHaveLength(PICTURE_IDS.length * 4);
  });

  it('has complete texts in both languages, with an alt text for every picture', () => {
    expect(catalogProblems(JOURNEY_TEXT)).toEqual([]);
    for (const lang of ['de', 'en'] as const) {
      for (const id of PICTURE_IDS) {
        expect(JOURNEY_TEXT[lang].alt[id].trim(), `${lang} ${id}`).not.toBe('');
      }
      for (const id of MODULE_IDS) {
        expect(JOURNEY_TEXT[lang].descriptions[id].trim(), `${lang} ${id}`).not.toBe('');
      }
    }
  });
});
