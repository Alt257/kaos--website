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
  {
    id: 'kab-270112',
    title: 'K-baret',
    startAt: new Date('2027-01-12T19:30-05:00'),
    endAt: new Date('2027-01-12T21:10-05:00'),
    description:
      "Quoi de plus beau pour célébrer l'arrivée en 2027 qu'un K-baret avec comme thème « LE TEMPS » ?",
    url: 'https://www.labrassee.cafe/scene',
    venue: CAFE_LA_BRASSEE,
  },
  {
    id: 'kab-270202',
    title: 'K-baret',
    startAt: new Date('2027-02-02T19:30-05:00'),
    endAt: new Date('2027-02-02T21:10-05:00'),
    description:
      "Le K-baret vous invite à une soirée d'impro en 2 parties : la 1ère partie est toujours un format cabaret, " +
      "et la seconde est au choix de l'animateur/ice !",
    url: 'https://www.labrassee.cafe/scene',
    venue: CAFE_LA_BRASSEE,
  },
  {
    id: 'kab-270302',
    title: 'K-baret',
    startAt: new Date('2027-03-02T19:30-05:00'),
    endAt: new Date('2027-03-02T21:15-05:00'),
    description:
      "Le K-baret vous invite à une soirée d'impro en 2 parties : la 1ère partie est toujours un format cabaret, " +
      "et la seconde est au choix de l'animateur/ice !",
    url: 'https://www.labrassee.cafe/scene',
    venue: CAFE_LA_BRASSEE,
  },
  {
    id: 'kab-270406',
    title: 'K-baret',
    startAt: new Date('2027-04-06T19:30-04:00'),
    endAt: new Date('2027-04-06T21:15-04:00'),
    description:
      "Le K-baret vous invite à une soirée d'impro en 2 parties : la 1ère partie est toujours un format cabaret, " +
      "et la seconde est au choix de l'animateur/ice !",
    url: 'https://www.labrassee.cafe/scene',
    venue: CAFE_LA_BRASSEE,
  },
  {
    id: 'kab-270504',
    title: 'K-baret',
    startAt: new Date('2027-05-04T19:30-04:00'),
    endAt: new Date('2027-05-04T21:15-04:00'),
    description:
      "Le K-baret vous invite à une soirée d'impro en 2 parties : la 1ère partie est toujours un format cabaret, " +
      "et la seconde est au choix de l'animateur/ice !",
    url: 'https://www.labrassee.cafe/scene',
    venue: CAFE_LA_BRASSEE,
  },
  {
    id: 'kab-270601',
    title: 'K-baret',
    startAt: new Date('2027-06-01T19:30-04:00'),
    endAt: new Date('2027-06-01T21:15-04:00'),
    description:
      "Le K-baret vous invite à une soirée d'impro en 2 parties : la 1ère partie est toujours un format cabaret, " +
      "et la seconde est au choix de l'animateur/ice !",
    url: 'https://www.labrassee.cafe/scene',
    venue: CAFE_LA_BRASSEE,
  },
  {
    id: 'kab-270706',
    title: 'K-baret',
    startAt: new Date('2027-07-06T19:30-04:00'),
    endAt: new Date('2027-07-06T21:15-04:00'),
    description:
      "Le K-baret vous invite à une soirée d'impro en 2 parties : la 1ère partie est toujours un format cabaret, " +
      "et la seconde est au choix de l'animateur/ice !",
    url: 'https://www.labrassee.cafe/scene',
    venue: CAFE_LA_BRASSEE,
  },
  {
    id: 'kab-270803',
    title: 'K-baret',
    startAt: new Date('2027-08-03T19:30-04:00'),
    endAt: new Date('2027-08-03T21:15-04:00'),
    description:
      "Le K-baret vous invite à une soirée d'impro en 2 parties : la 1ère partie est toujours un format cabaret, " +
      "et la seconde est au choix de l'animateur/ice !",
    url: 'https://www.labrassee.cafe/scene',
    venue: CAFE_LA_BRASSEE,
  },
  {
    id: 'kab-270907',
    title: 'K-baret',
    startAt: new Date('2027-09-07T19:30-04:00'),
    endAt: new Date('2027-09-07T21:15-04:00'),
    description:
      "Le K-baret vous invite à une soirée d'impro en 2 parties : la 1ère partie est toujours un format cabaret, " +
      "et la seconde est au choix de l'animateur/ice !",
    url: 'https://www.labrassee.cafe/scene',
    venue: CAFE_LA_BRASSEE,
  },
  {
    id: 'kab-271005',
    title: 'K-baret',
    startAt: new Date('2027-10-05T19:30-04:00'),
    endAt: new Date('2027-10-05T21:15-04:00'),
    description:
      "Le K-baret vous invite à une soirée d'impro en 2 parties : la 1ère partie est toujours un format cabaret, " +
      "et la seconde est au choix de l'animateur/ice !",
    url: 'https://www.labrassee.cafe/scene',
    venue: CAFE_LA_BRASSEE,
  },
  {
    id: 'kab-271102',
    title: 'K-baret',
    startAt: new Date('2027-11-02T19:30-04:00'),
    endAt: new Date('2027-11-02T21:15-04:00'),
    description:
      "Le K-baret vous invite à une soirée d'impro en 2 parties : la 1ère partie est toujours un format cabaret, " +
      "et la seconde est au choix de l'animateur/ice !",
    url: 'https://www.labrassee.cafe/scene',
    venue: CAFE_LA_BRASSEE,
  },
  {
    id: 'kab-271207',
    title: 'K-baret',
    startAt: new Date('2027-12-07T19:30-05:00'),
    endAt: new Date('2027-12-07T21:15-05:00'),
    description:
      "Le K-baret vous invite à une soirée d'impro en 2 parties : la 1ère partie est toujours un format cabaret, " +
      "et la seconde est au choix de l'animateur/ice !",
    url: 'https://www.labrassee.cafe/scene',
    venue: CAFE_LA_BRASSEE,
  },
];
