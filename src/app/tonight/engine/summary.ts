import { Lang } from '../../core/language';
import { DarknessLevel, StoredPlace, TonightInfo } from '../../core/models';
import { TONIGHT_SENTENCES } from '../i18n';
import { Moment, momentsFor, preselectedMoment } from './moments';
import { Night, NightPlace, Span, nextNight, tonight } from './night';
import { NightSky, SkyList, highlightFor, listFor, milkyWayTonight } from './visibility';
import { LocalDate, addDays, clockTime, dayAndMonth, daysBetween, spokenTime, weekday, zonedTime } from './time';

/** The names of the five darkness levels, in German. */
export const DARKNESS_NAMES: Record<DarknessLevel, string> = TONIGHT_SENTENCES.de.darknessNames;

/** What can be seen at each level, in German. */
export const DARKNESS_SENTENCES: Record<DarknessLevel, string> = TONIGHT_SENTENCES.de.darknessSentences;

/** One line of the conditions: a bold part and the rest of the sentence. */
export interface ConditionLine {
  readonly value: string;
  readonly label: string;
  /** Shown highlighted, e.g. a disturbing Moon. */
  readonly warn?: boolean;
}

export interface Conditions {
  readonly dark: ConditionLine;
  readonly moon: ConditionLine;
}

const NEW_MOON = 0.03;
const FULL_MOON = 0.97;
const THIN = 0.25;

/** „fast voll“, „Halbmond“ … */
export function moonPhaseWord(fraction: number, lang: Lang = 'de'): string {
  const p = TONIGHT_SENTENCES[lang].phase;
  if (fraction < NEW_MOON) {
    return p.new;
  }
  if (fraction > FULL_MOON) {
    return p.full;
  }
  if (fraction > 0.6) {
    return p.nearlyFull;
  }
  return fraction > 0.4 ? p.half : p.crescent;
}

/** The part of the night the Moon is spoken about for: the dark span, else sunset to sunrise. */
function nightSpan(night: Night): Span {
  if (night.dark) {
    return night.dark;
  }
  return night.sunset && night.sunrise ? { start: night.sunset, end: night.sunrise } : night.window;
}

/** The two lines above the moments: „Dunkel ab 18:15 Uhr“ and „Mond 94 %, fast voll, ab 17:15 Uhr am Himmel“. */
export function conditionsFor(night: Night, tz: string, moonDisturbs: boolean, lang: Lang = 'de'): Conditions {
  const w = TONIGHT_SENTENCES[lang];
  const dark: ConditionLine = night.dark ? { value: w.darkFrom(clockTime(night.dark.start, tz)), label: '' } : { value: w.notQuiteDark, label: w.tonight };
  const f = night.moonFraction;
  const span = nightSpan(night);
  const up = night.moonUp.filter((m) => m.end > span.start && m.start < span.end);
  let when: string;
  if (f < NEW_MOON || up.length === 0) {
    when = w.moonNotUp;
  } else if (up[0].start > (night.sunset ?? night.window.start)) {
    when = w.moonFrom(clockTime(up[0].start, tz));
  } else {
    when = up[0].end < span.end ? w.moonUntil(clockTime(up[0].end, tz)) : w.moonAllNight;
  }
  return { dark, moon: { value: w.moonValue(Math.round(f * 100)), label: `${moonPhaseWord(f, lang)}, ${when}`, warn: moonDisturbs } };
}

/** „Um 20 Uhr siehst du 6 Dinge mit blossem Auge.“ with one clause for the main condition. */
export function summarySentence(list: SkyList, moment: Moment, night: Night, darkness: DarknessLevel, lang: Lang = 'de'): string {
  const w = TONIGHT_SENTENCES[lang];
  const n = list.visible.length;
  if (n === 0) {
    return w.nothing;
  }
  const count = w.count(moment.clock, n);
  if (!night.dark) {
    return `${count} ${w.notDark}`;
  }
  if (list.moonDisturbs) {
    return `${count} ${w.moonDisturbs}`;
  }
  if (list.visible.some((v) => v.id === 'milchstrasse')) {
    return `${count} ${w.milkyWayNight}`;
  }
  return darkness < 3 ? `${count} ${w.tooBright}` : count;
}

/** „morgen“, „am Dienstag“, „am 3. Dezember“ */
function when(from: LocalDate, to: LocalDate, lang: Lang): string {
  const w = TONIGHT_SENTENCES[lang];
  const days = daysBetween(from, to);
  if (days === 1) {
    return w.tomorrow;
  }
  return days <= 6 ? w.onWeekday(weekday(to, lang)) : w.onDate(dayAndMonth(to, lang));
}

/** The next night with a best time (dark, without a disturbing Moon, at least an hour). */
export function nextMilkyWayNight(place: NightPlace, night: Night): Night | null {
  return nextNight(place, night.evening, (n) => n.best !== null);
}

/** Why the next good night is good, in one sentence. */
function why(next: Night, tz: string, lang: Lang): string {
  const w = TONIGHT_SENTENCES[lang];
  const { dark, best } = next;
  if (!dark || !best) {
    return '';
  }
  if (best.end < dark.end) {
    const midnight = zonedTime(addDays(next.evening, 1), 0, 0, tz);
    return best.end >= midnight ? w.afterMidnight : w.risesAt(spokenTime(best.end, tz, lang));
  }
  if (best.start > dark.start) {
    return w.setAt(spokenTime(best.start, tz, lang));
  }
  return w.noMoon;
}

/** The note about the Milky Way's next good night, or `null` when it can be seen tonight. */
export function milkyWayNote(place: NightPlace, night: Night, darkness: DarknessLevel, visibleTonight: boolean, lang: Lang = 'de'): string | null {
  if (visibleTonight) {
    return null;
  }
  const w = TONIGHT_SENTENCES[lang];
  const brighter = darkness < 3 ? w.driveOut : '';
  const next = nextMilkyWayNight(place, night);
  if (!next || !next.best) {
    return `${w.noGoodNight}${brighter}`;
  }
  const tz = place.tz;
  const date = w.nextDate(weekday(next.evening, lang), dayAndMonth(next.evening, lang), clockTime(next.best.start, tz), clockTime(next.best.end, tz));
  return `${date} ${why(next, tz, lang)}${brighter}`;
}

/** One sentence about what the Moon does tonight, for the home card. */
export function moonLine(night: Night, tz: string, lang: Lang = 'de'): string {
  const w = TONIGHT_SENTENCES[lang].moonLine;
  const f = night.moonFraction;
  if (f < NEW_MOON) {
    return w.new;
  }
  const span = nightSpan(night);
  const up = night.moonUp.filter((m) => m.end > span.start && m.start < span.end);
  if (up.length === 0) {
    return w.notUp;
  }
  const first = up[0];
  const risesDuring = first.start > span.start;
  const setsDuring = first.end < span.end;
  const dark = !!night.dark;
  if (!risesDuring && !setsDuring) {
    if (f > FULL_MOON) {
      return w.full;
    }
    return f > THIN ? w.allNight : w.thinAllNight;
  }
  if (!risesDuring) {
    const t = spokenTime(first.end, tz, lang);
    if (f <= THIN) {
      return w.thinSets(t);
    }
    return dark ? w.setsDark(t) : w.sets(t);
  }
  const t = spokenTime(first.start, tz, lang);
  if (f <= THIN) {
    return w.thinRises(t);
  }
  return dark ? w.risesDark(t) : w.rises(t);
}

/**
 * Tonight in a few lines for the home-screen card, with the same rules as the page.
 * Loaded with a dynamic import, so the astronomy library stays out of the home chunk.
 */
export function summarize(place: StoredPlace, darkness: DarknessLevel, now: Date, lang: Lang = 'de'): TonightInfo {
  const w = TONIGHT_SENTENCES[lang].card;
  const night = tonight(place, now);
  const sky = new NightSky(place, night, darkness, lang);
  const moments = momentsFor(night, place.tz, lang);
  const moment = moments.find((m) => m.id === preselectedMoment(moments, now)) as Moment;
  const count = listFor(sky, moment).visible.length;
  const highlight = highlightFor(sky, moments, moment);
  const things = w.things(count);
  const example = highlight ? w.example(highlight.name, highlight.direction) : '';
  const mwTonight = milkyWayTonight(sky, moments);
  const next = mwTonight ? null : nextMilkyWayNight(place, night);
  return {
    location: place.name,
    darkness,
    headline: count ? w.headline(things, example) : w.nothing,
    darkFrom: night.dark ? w.darkFrom(spokenTime(night.dark.start, place.tz, lang)) : w.notDark,
    moon: moonLine(night, place.tz, lang),
    milkyWayNext: mwTonight ? undefined : next ? w.milkyWayAgain(when(night.evening, next.evening, lang)) : w.milkyWayNot,
  };
}
