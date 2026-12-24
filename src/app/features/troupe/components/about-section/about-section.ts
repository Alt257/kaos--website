import { Component, input } from '@angular/core';

import { RichText } from '../../../../shared/components/rich-text/rich-text';
import { TroupeAboutContent } from '../../troupe.data';

@Component({
  selector: 'app-about-section',
  imports: [RichText],
  templateUrl: './about-section.html',
  styleUrl: './about-section.css',
})
export class AboutSection {
  readonly about = input.required<TroupeAboutContent>();
}
