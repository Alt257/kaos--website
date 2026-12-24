import { Component, input } from '@angular/core';

import { RichText } from '../../../../shared/components/rich-text/rich-text';
import { TroupeText } from '../../troupe.data';

@Component({
  selector: 'app-presentation-text',
  imports: [RichText],
  templateUrl: './presentation-text.html',
  styleUrl: './presentation-text.css',
})
export class PresentationText {
  readonly presentation = input.required<TroupeText>();
}
