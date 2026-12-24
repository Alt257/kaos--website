import { computed, inject, Injectable, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

import { Show } from '../../core/shows/show';
import { ShowRepository } from '../../core/shows/show-repository';

/**
 * État partagé par les composants de la feature : spectacles à venir et spectacle sélectionné.
 *
 * À fournir par la page (`providers`), pas en `root` : la liste est ainsi relue à chaque visite.
 */
@Injectable()
export class ShowsStore {
  readonly upcomingShows = toSignal(inject(ShowRepository).upcomingShows(), { initialValue: [] });
  readonly nextShow = computed(() => this.upcomingShows().at(0));
  readonly hasShows = computed(() => this.upcomingShows().length > 0);

  private readonly _selectedShow = signal<Show | undefined>(undefined);
  /** Spectacle dont le détail est affiché, `undefined` si aucun. */
  readonly selectedShow = this._selectedShow.asReadonly();

  select(show: Show): void {
    this._selectedShow.set(show);
  }

  clearSelection(): void {
    this._selectedShow.set(undefined);
  }
}
