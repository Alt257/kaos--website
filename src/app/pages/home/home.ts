import { Component, inject } from '@angular/core';

import { News } from '../../features/news/news/news';
import { NextShow } from '../../features/shows/next-show/next-show';
import { ShowDetailsDialog } from '../../features/shows/show-details-dialog/show-details-dialog';
import { ShowsStore } from '../../features/shows/shows-store';
import { UpcomingShows } from '../../features/shows/upcoming-shows/upcoming-shows';
import { TroupeAbout } from '../../features/troupe/troupe-about/troupe-about';
import { TroupePresentation } from '../../features/troupe/troupe-presentation/troupe-presentation';

/** Page d'accueil : place les features, sans porter d'état. */
@Component({
  selector: 'app-home',
  imports: [News, NextShow, ShowDetailsDialog, TroupeAbout, TroupePresentation, UpcomingShows],
  providers: [ShowsStore],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  /** La grille du hero change quand il n'y a aucun spectacle à venir. */
  protected readonly hasShows = inject(ShowsStore).hasShows;
}
