import { Component } from '@angular/core';

import { PresentationText } from '../components/presentation-text/presentation-text';
import { TROUPE_PRESENTATION } from '../troupe.data';

/** Présentation courte de la troupe. */
@Component({
  selector: 'app-troupe-presentation',
  imports: [PresentationText],
  template: `<app-presentation-text [presentation]="presentation" />`,
})
export class TroupePresentation {
  protected readonly presentation = TROUPE_PRESENTATION;
}
