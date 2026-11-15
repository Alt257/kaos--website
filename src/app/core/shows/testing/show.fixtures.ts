import { Show, ShowVenue } from '../show';

/**
 * Fixtures de test des spectacles — à n'importer que depuis des `*.spec.ts`.
 *
 * Chaque fabrique renvoie une valeur complète et valide ; un test surcharge explicitement
 * les champs sur lesquels portent ses assertions.
 */

/** Lieu de spectacle valide, surchargeable champ par champ. */
export function aVenue(overrides: Partial<ShowVenue> = {}): ShowVenue {
  return {
    name: 'Café la Brassée',
    url: 'https://www.labrassee.cafe/',
    address: {
      street: '2522 rue Beaubien Est',
      postalCode: 'H1Y 1G2',
      city: 'Montréal',
      region: 'QC',
      country: 'Canada',
    },
    location: { latitude: 45.5492, longitude: -73.5912 },
    ...overrides,
  };
}

/** Spectacle valide (`endAt` postérieur à `startAt`), surchargeable champ par champ. */
export function aShow(overrides: Partial<Show> = {}): Show {
  return {
    id: 'show-1',
    title: 'Cabaret KAOS',
    startAt: new Date('2026-12-01T19:30-05:00'),
    endAt: new Date('2026-12-01T21:10-05:00'),
    description: "Cabaret d'impro en 2 parties",
    url: 'https://www.labrassee.cafe/scene',
    venue: aVenue(),
    ...overrides,
  };
}
