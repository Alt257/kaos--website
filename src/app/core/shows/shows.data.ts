import { Show, ShowVenue } from './show';

/** Café la Brassée, à Montréal — coordonnées issues d'OpenStreetMap. */
const CAFE_LA_BRASSEE: ShowVenue = {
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
};

/**
 * Spectacles de la troupe : contenu réel du site, provisoire en attendant le backend.
 */
export const SHOWS: readonly Show[] = [
  // {
  //   id: 'brassee-2027-01-05',
  //   title: 'Kabaret K.A.O.S.',
  //   startAt: new Date('2027-01-05T19:30-05:00'),
  //   endAt: new Date('2027-01-05T21:10-05:00'),
  //   description: 'Le Kabaret K.A.O.S. présente sa thématique de janvier 2027 : LE TEMPS',
  //   url: 'https://www.labrassee.cafe/scene',
  //   venue: CAFE_LA_BRASSEE,
  // },
];
