import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TheUnseen, isUnseenPart } from './the-unseen';

/** The module page of Modul E: "Das Unsichtbare" in its free-exploration variant; `?teil=` names the part to land on. */
@Component({
  selector: 'app-the-unseen-page',
  imports: [TheUnseen],
  template: `<main><app-the-unseen variant="freies-erkunden" [startPart]="part" /></main>`,
  styles: `:host, main { display: block; }`,
})
export class TheUnseenPage {
  private readonly teil = inject(ActivatedRoute).snapshot.queryParamMap.get('teil');
  protected readonly part = isUnseenPart(this.teil) ? this.teil : null;
}
