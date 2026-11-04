import { Show, ShowVenue } from './show';

/** Café la Brassée — adresse et coordonnées provisoires, à confirmer. */
const CAFE_LA_BRASSEE: ShowVenue = {
  name: 'Café la Brassée',
  url: 'https://www.labrassee.cafe/',
  address: { street: '12 rue Saint-Jean', postalCode: '69005', city: 'Lyon' },
  location: { latitude: 45.7622, longitude: 4.8272 },
};

export const UPCOMING_SHOWS_MOCK: readonly Show[] = [
  {
    id: 'brassee-2026-11-03',
    title: 'Cabaret KAOS',
    startAt: new Date('2026-11-03T19:30'),
    endAt: new Date('2026-11-03T21:15'),
    description: "Cabaret d'impro avec une surprise en 2ième partie !",
    url: 'https://www.labrassee.cafe/scene',
    venue: CAFE_LA_BRASSEE,
  },
  {
    id: 'brassee-2026-12-01',
    title: 'Cabaret KAOS',
    startAt: new Date('2026-12-01T19:30'),
    endAt: new Date('2026-12-01T21:15'),
    description: "Cabaret d'impro avec une surprise en 2ième partie !",
    url: 'https://www.labrassee.cafe/scene',
    venue: CAFE_LA_BRASSEE,
  },
];
