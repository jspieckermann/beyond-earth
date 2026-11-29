import { Component } from '@angular/core';
import { TimeMachine } from './time-machine';

/** The module page of Modul D: "Licht als Zeitmaschine" in its free-exploration variant. */
@Component({
  selector: 'app-time-machine-page',
  imports: [TimeMachine],
  template: `<main><app-time-machine variant="freies-erkunden" /></main>`,
  styles: `:host, main { display: block; }`,
})
export class TimeMachinePage {}
