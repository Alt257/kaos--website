import { Component, computed, effect, signal, viewChild } from '@angular/core';
import { Show } from '../../core/shows/show';
import { UPCOMING_SHOWS_MOCK } from '../../core/shows/shows.mock';
import { ShowCard } from './components/show-card/show-card';
import { ShowDetails } from './components/show-details/show-details';

@Component({
  selector: 'app-home',
  imports: [ShowCard, ShowDetails],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly upcomingShows = signal<readonly Show[]>(UPCOMING_SHOWS_MOCK);

  protected readonly nextShow = computed(() => this.upcomingShows().at(0));

  /** Spectacle dont la modale de détail est affichée, `undefined` si aucune. */
  protected readonly selectedShow = signal<Show | undefined>(undefined);

  private readonly details = viewChild(ShowDetails);

  constructor() {
    // Ouvre la modale dès que son instance est rendue par le bloc `@if (selectedShow())`.
    effect(() => this.details()?.open());
  }

  protected onShowSelected(show: Show): void {
    this.selectedShow.set(show);
  }

  protected onDetailsClosed(): void {
    this.selectedShow.set(undefined);
  }
}
