import { Component, computed, inject, input, output, signal } from '@angular/core';
import { FormField, form, validate } from '@angular/forms/signals';
import { BirthYear } from '../../core/birth-year';
import { CLOCK } from '../../core/clock';
import { formatNumber } from '../../core/format';
import { COMMON } from '../../core/i18n';
import { Language, localized } from '../../core/language';
import { EXAMPLE_STAR_ID, findBirthStar } from '../data/birth-stars';
import { TIME_MACHINE_TEXT } from '../i18n';
import { BirthStarResult, birthSentence, birthStarFor, nextYearStar } from '../engine/light';
import { StarFigure } from './star-figure';


/**
 * "Dein Geburtsstern": asks for the birth year (optional, only on this device, shared with Modul A) and shows the
 * star whose light set off about the year the user was born, with an honest sentence. Without a year it invites and
 * shows Arktur as an example. The compact form is used in the main journey.
 */
@Component({
  selector: 'app-birth-star',
  imports: [FormField, StarFigure],
  templateUrl: './birth-star.html',
  styleUrl: './birth-star.css',
})
export class BirthStarPart {
  /** The main journey: a compact card, a way to skip, no outlook and no sharing. */
  readonly compact = input(false);
  /** A birth star was found after the user entered a year. */
  readonly found = output<void>();
  readonly share = output<void>();
  readonly facts = output<void>();

  protected readonly birthYear = inject(BirthYear);
  private readonly clock = inject(CLOCK);
  protected readonly currentYear = computed(() => this.clock().getFullYear());

  private readonly lang = inject(Language).current;
  protected readonly t = localized(TIME_MACHINE_TEXT);
  protected readonly common = localized(COMMON);
  protected readonly example = computed(() => findBirthStar(EXAMPLE_STAR_ID, this.lang()));
  /** The result for the stored birth year, or null. */
  readonly result = computed<BirthStarResult | null>(() => {
    const year = this.birthYear.year();
    return year === null ? null : birthStarFor(this.currentYear(), year, this.lang());
  });
  protected readonly sentence = computed(() => {
    const r = this.result();
    return r ? birthSentence(r, this.lang()) : '';
  });
  protected readonly distance = computed(() => {
    const r = this.result();
    return r ? this.t().birth.distance(formatNumber(this.lang(), r.star.lightYears, { maximumFractionDigits: 1 }), r.star.constellation) : '';
  });
  protected readonly next = computed(() => {
    const year = this.birthYear.year();
    return year === null ? null : nextYearStar(this.currentYear(), year, this.lang());
  });

  /** Main journey: the user chose to go on without a year. */
  protected readonly skipped = signal(false);
  protected readonly announcement = signal('');
  private readonly submitted = signal(false);
  private readonly model = signal({ year: this.birthYear.year()?.toString() ?? '' });

  protected readonly yearForm = form(this.model, (path) => {
    validate(path.year, ({ value }) => {
      const year = Number(value());
      return this.birthYear.isValid(year) && /^\d{4}$/.test(value().trim())
        ? undefined
        : { kind: 'range', message: this.t().birth.error(this.currentYear()) };
    });
  });

  protected readonly showError = computed(() => this.submitted() && this.yearForm.year().invalid());
  protected readonly errorText = computed(() => this.yearForm.year().errors()[0]?.message ?? '');

  /** The year is entered: the star appears (or changes) and its sentence is announced once. */
  protected save(event?: Event): void {
    event?.preventDefault();
    this.submitted.set(true);
    if (this.yearForm.year().invalid()) {
      return;
    }
    const year = Number(this.model().year.trim());
    if (year === this.birthYear.year()) {
      return;
    }
    this.birthYear.set(year);
    this.submitted.set(false);
    this.announcement.set(this.sentence().replace(/[„“]/g, ''));
    this.found.emit();
  }

  protected forget(): void {
    this.birthYear.clear();
    this.model.set({ year: '' });
    this.submitted.set(false);
    this.announcement.set('');
  }
}
