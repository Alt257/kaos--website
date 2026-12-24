import { Component, inject } from '@angular/core';

import { ShowCard } from '../components/show-card/show-card';
import { ShowsStore } from '../shows-store';

/** Liste des spectacles à venir. N'affiche rien s'il n'y en a aucun. */
@Component({
  selector: 'app-upcoming-shows',
  imports: [ShowCard],
  templateUrl: './upcoming-shows.html',
  styleUrl: './upcoming-shows.css',
})
export class UpcomingShows {
  protected readonly store = inject(ShowsStore);
}
