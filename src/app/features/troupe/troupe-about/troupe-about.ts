import { Component } from '@angular/core';

import { AboutSection } from '../components/about-section/about-section';
import { TROUPE_ABOUT } from '../troupe.data';

/** Section « à propos » de la troupe. */
@Component({
  selector: 'app-troupe-about',
  imports: [AboutSection],
  templateUrl: './troupe-about.html',
})
export class TroupeAbout {
  protected readonly about = TROUPE_ABOUT;
}
