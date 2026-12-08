import { Component, input } from '@angular/core';

/** The fact table of a telescope picture: „Betrieben von“, „Benannt nach“, „Spiegel“ and the other rows. */
@Component({
  selector: 'app-eyes-telescope-facts',
  template: `
    <dl>
      @for (row of rows(); track row[0]) {
        <div class="row">
          <dt>{{ row[0] }}</dt>
          <dd>{{ row[1] }}</dd>
        </div>
      }
    </dl>
  `,
  styles: `
    :host { display: block; }
    dl { margin: 0; display: grid; gap: 10px; }
    .row { display: grid; grid-template-columns: minmax(7rem, 9rem) 1fr; gap: 12px; }
    dt { color: var(--color-ink-muted); font-size: 0.875rem; }
    dd { margin: 0; color: var(--color-ink); font-size: 0.9375rem; line-height: 1.4; }
    @media (max-width: 420px) {
      .row { grid-template-columns: 1fr; gap: 2px; }
    }
  `,
})
export class EyesTelescopeFacts {
  readonly rows = input.required<readonly (readonly [string, string])[]>();
}
