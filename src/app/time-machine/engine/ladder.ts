import { formatNumber } from '../../core/format';
import { Lang } from '../../core/language';
import { BirthStar } from '../data/birth-stars';
import { TIME_MACHINE_TEXT } from '../i18n';
import { Station, StationPicture, UnitGroup } from '../data/stations';
import { reversalYear } from './light';

/** One entry of the light ladder, in reading order. */
export type LadderRow =
  | { readonly kind: 'unit'; readonly label: UnitGroup }
  | { readonly kind: 'life'; readonly year: number }
  | {
      readonly kind: 'entry';
      readonly id: string;
      readonly years: number;
      readonly time: string;
      readonly name: string;
      readonly sentence: string;
      readonly then: string;
      readonly picture: StationPicture;
      readonly alt: string;
      /** This entry is the user's birth star. */
      readonly birth: boolean;
      /** The collapsible reversal, if any. */
      readonly reversal: string | null;
    };

export interface LadderBirth {
  readonly star: BirthStar;
  readonly birthYear: number;
  readonly age: number;
}

export interface LadderOptions {
  /** The current year, for the reversal at Arktur and the birth star's own entry. */
  readonly year: number;
  readonly birth: LadderBirth | null;
  /** Quiet unit labels and the life line (free exploration only). */
  readonly units: boolean;
  readonly lifeLine: boolean;
  readonly reversals: boolean;
  /** The language of the texts built here (default German). */
  readonly lang?: Lang;
}


function unitOf(years: number): UnitGroup {
  return years < 100 ? 'Jahre' : 'Jahrhunderte';
}

function stationRow(station: Station, options: LadderOptions, birth: boolean): LadderRow {
  const reversal = !options.reversals || !station.reversal
    ? null
    : station.reversal === 'year'
      ? TIME_MACHINE_TEXT[options.lang ?? 'de'].ladder.reversalYear(station.name, reversalYear(options.year, station.years))
      : station.reversal;
  return {
    kind: 'entry',
    id: station.id,
    years: station.years,
    time: station.time,
    name: station.name,
    sentence: station.sentence,
    then: station.then,
    picture: station.picture,
    alt: station.alt,
    birth,
    reversal,
  };
}

/** The birth star as an entry of its own, where it is not one of the stations. */
function birthRow(star: BirthStar, year: number, lang: Lang): LadderRow {
  const t = TIME_MACHINE_TEXT[lang].ladder;
  return {
    kind: 'entry',
    id: star.id,
    years: star.lightYears,
    time: t.years(formatNumber(lang, star.lightYears, { maximumFractionDigits: 1 })),
    name: star.name,
    sentence: t.birthSentence(star.constellation),
    then: t.birthThen(reversalYear(year, star.lightYears)),
    picture: { kind: 'glow', shape: 'point', color: '#ffe2b0', size: 10 },
    alt: t.birthAlt(star.name, star.constellation),
    birth: true,
    reversal: null,
  };
}

/**
 * The light ladder in reading order: the stations (and the birth star, merged with its station or inserted at its
 * light time), the life line before the first entry whose light set off before the birth, and a unit label before
 * each group of stations.
 */
export function ladderRows(stations: readonly Station[], options: LadderOptions): LadderRow[] {
  const birth = options.birth;
  const merged = birth ? stations.some((s) => s.id === birth.star.id) : false;
  const entries: { row: LadderRow; unit: UnitGroup; years: number }[] = stations.map((s) => ({
    row: stationRow(s, options, !!birth && s.id === birth.star.id),
    unit: s.unit,
    years: s.years,
  }));
  if (birth && !merged) {
    entries.push({ row: birthRow(birth.star, options.year, options.lang ?? 'de'), unit: unitOf(birth.star.lightYears), years: birth.star.lightYears });
    entries.sort((a, b) => a.years - b.years);
  }
  const rows: LadderRow[] = [];
  let unit: UnitGroup | null = null;
  let lifePlaced = !birth || !options.lifeLine;
  for (const entry of entries) {
    if (!lifePlaced && entry.years > (birth as LadderBirth).age) {
      rows.push({ kind: 'life', year: (birth as LadderBirth).birthYear });
      lifePlaced = true;
    }
    if (options.units && entry.unit !== unit) {
      rows.push({ kind: 'unit', label: entry.unit });
    }
    unit = entry.unit;
    rows.push(entry.row);
  }
  if (!lifePlaced) {
    rows.push({ kind: 'life', year: (birth as LadderBirth).birthYear });
  }
  return rows;
}
