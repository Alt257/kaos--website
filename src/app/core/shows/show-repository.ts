import { Observable } from 'rxjs';

import { Show } from './show';

/**
 * Port d'accès aux spectacles, qui sert aussi de jeton d'injection.
 *
 * Signature asynchrone : un futur client HTTP la respectera sans changement.
 */
export abstract class ShowRepository {
  /** Spectacles à venir ou en cours, du plus proche au plus lointain. */
  abstract upcomingShows(): Observable<readonly Show[]>;
}
