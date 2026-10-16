import { Component, computed, signal } from '@angular/core';
import { Show } from '../../core/shows/show';
import { UPCOMING_SHOWS_MOCK } from '../../core/shows/shows.mock';
import { ShowCard } from './components/show-card/show-card';

@Component({
  selector: 'app-home',
  imports: [ShowCard],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly upcomingShows = signal<readonly Show[]>(UPCOMING_SHOWS_MOCK);

  protected readonly nextShow = computed(() => this.upcomingShows().at(0));
}
