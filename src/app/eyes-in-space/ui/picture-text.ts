import { Component, ElementRef, input, output, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * The text of a picture at its bottom left: the name, large; what one sees; the line with distance and year; and below,
 * small, „Wie genau weiss man das?“ and the comparison where the picture has one. On a telescope picture the sentence is
 * its story and there is no line.
 */
@Component({
  selector: 'app-eyes-picture-text',
  imports: [RouterLink],
  template: `
    <h2 #nameEl class="name" tabindex="-1">{{ name() }}</h2>
    <p class="sentence">{{ sentence() }}</p>
    @if (line(); as l) {
      <p class="line">{{ l }}</p>
    }
    <p class="links">
      <button type="button" class="link" (click)="facts.emit($event.currentTarget)">{{ factsLabel() }}</button>
      @if (compare(); as c) {
        <a #compareLink class="link" [routerLink]="c.path">{{ c.label }}</a>
      }
    </p>
  `,
  styles: `
    :host { display: block; }
    .name {
      margin: 0 0 6px; font-family: var(--font-serif); font-weight: 500; font-size: clamp(1.625rem, 5vw, 2.5rem);
      line-height: 1.05; color: var(--color-ink-bright);
    }
    .sentence { margin: 0 0 6px; font-size: 0.9375rem; line-height: 1.45; color: var(--color-ink); }
    .line { margin: 0 0 4px; font-size: 0.8125rem; color: var(--color-ink-soft); }
    .links { display: flex; flex-wrap: wrap; column-gap: 16px; margin: 0; }
    .link {
      display: inline-flex; align-items: center; min-height: 44px; padding: 0; border: 0; background: none;
      font: inherit; font-size: 0.8125rem; color: var(--color-ink-soft); text-decoration: underline;
      text-underline-offset: 3px; cursor: pointer;
    }
    .link:hover { color: var(--color-ink); }
  `,
})
export class EyesPictureText {
  readonly name = input.required<string>();
  readonly sentence = input.required<string>();
  /** „ca. 6.500 Lichtjahre · 2014“; none on a telescope picture. */
  readonly line = input<string | null>(null);
  readonly factsLabel = input.required<string>();
  /** The comparison link, on the four pictures that have one. */
  readonly compare = input<{ readonly label: string; readonly path: string } | null>(null);
  /** „Wie genau weiss man das?“ was activated; carries the button to return focus to. */
  readonly facts = output<EventTarget | null>();
  private readonly nameEl = viewChild.required<ElementRef<HTMLElement>>('nameEl');
  private readonly compareLink = viewChild<ElementRef<HTMLElement>>('compareLink');

  /** Moves focus to the picture's name. */
  focusName(): void {
    this.nameEl().nativeElement.focus();
  }

  /** Moves focus to the comparison link, when a comparison closes; to the name where there is none. */
  focusCompare(): void {
    (this.compareLink() ?? this.nameEl()).nativeElement.focus();
  }
}
