import { Component, inject } from '@angular/core';

import { ShowCard } from '../components/show-card/show-card';
import { ShowsStore } from '../shows-store';

/** Prochain spectacle, en carte compacte. N'affiche rien sans spectacle à venir. */
@Component({
  selector: 'app-next-show',
  imports: [ShowCard],
  templateUrl: './next-show.html',
  styleUrl: './next-show.css',
})
export class NextShow {
  protected readonly store = inject(ShowsStore);
}
