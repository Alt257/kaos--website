import { Component } from '@angular/core';

import { AboutSection } from '../components/about-section/about-section';
import { TROUPE_ABOUT } from '../troupe.data';

/** Section « à propos » de la troupe. */
@Component({
  selector: 'app-troupe-about',
  imports: [AboutSection],
  template: `<app-about-section [about]="about" />`,
})
export class TroupeAbout {
  protected readonly about = TROUPE_ABOUT;
}
