import { inject, Injectable, InjectionToken } from '@angular/core';
import { Observable, of } from 'rxjs';

import { Show } from './show';
import { ShowRepository } from './show-repository';
import { SHOWS } from './shows.data';

/** Spectacles lus par `StaticShowRepository` — `SHOWS` par défaut, remplacé dans les tests. */
export const SHOWS_SOURCE = new InjectionToken<readonly Show[]>('SHOWS_SOURCE', {
  providedIn: 'root',
  factory: () => SHOWS,
});

/** Implémentation statique de `ShowRepository`, en attendant le backend. */
@Injectable()
export class StaticShowRepository extends ShowRepository {
  private readonly shows = inject(SHOWS_SOURCE);

  /** Spectacles non terminés (un spectacle en cours reste listé), triés par `startAt` croissant. */
  override upcomingShows(): Observable<readonly Show[]> {
    const now = Date.now();
    return of(
      this.shows
        .filter((show) => show.endAt.getTime() > now)
        .sort((a, b) => a.startAt.getTime() - b.startAt.getTime()),
    );
  }
}
