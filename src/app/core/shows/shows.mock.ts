import { Show } from './show';

export const UPCOMING_SHOWS_MOCK: readonly Show[] = [
  {
    id: 'brassee-2026-11-03',
    title: 'Cabaret KAOS',
    startAt: new Date('2026-11-03T19:30'),
    endAt: new Date('2026-11-03T21:15'),
    description: "Cabaret d'impro avec une surprise en 2ième partie !",
    url: 'https://www.labrassee.cafe/scene',
    venue: { name: 'Café la Brassée', url: 'https://www.labrassee.cafe/' },
  },
  {
    id: 'brassee-2026-12-01',
    title: 'Cabaret KAOS',
    startAt: new Date('2026-12-01T19:30'),
    endAt: new Date('2026-12-01T21:15'),
    description: "Cabaret d'impro avec une surprise en 2ième partie !",
    url: 'https://www.labrassee.cafe/scene',
    venue: { name: 'Café la Brassée', url: 'https://www.labrassee.cafe/' },
  },
];
