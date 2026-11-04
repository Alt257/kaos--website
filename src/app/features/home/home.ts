import { DOCUMENT } from '@angular/common';
import { Component, computed, effect, inject, signal, viewChild } from '@angular/core';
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

  private readonly document = inject(DOCUMENT);

  /** Élément focalisé à l'ouverture (le bouton de la carte d'origine), refocalisé à la fermeture. */
  private returnFocusTo: HTMLElement | undefined;

  constructor() {
    // Ouvre la modale dès que son instance est rendue par le bloc `@if (selectedShow())`.
    effect(() => this.details()?.open());
  }

  protected onShowSelected(show: Show): void {
    const active = this.document.activeElement;
    this.returnFocusTo = active instanceof HTMLElement ? active : undefined;
    this.selectedShow.set(show);
  }

  protected onDetailsClosed(): void {
    this.selectedShow.set(undefined);
    this.returnFocusTo?.focus();
    this.returnFocusTo = undefined;
  }
}
