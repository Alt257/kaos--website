import { UPCOMING_SHOWS_MOCK } from './shows.mock';

describe('UPCOMING_SHOWS_MOCK', () => {
  const shows = UPCOMING_SHOWS_MOCK.map((show) => [show.id, show] as const);

  it.each(shows)('%s se termine après avoir commencé', (_id, show) => {
    expect(show.endAt.getTime()).toBeGreaterThan(show.startAt.getTime());
  });

  it.each(shows)('%s a un lieu avec une adresse complète', (_id, { venue: { address } }) => {
    expect(address.street.trim()).not.toBe('');
    expect(address.postalCode.trim()).not.toBe('');
    expect(address.city.trim()).not.toBe('');
  });

  it.each(shows)('%s a un lieu avec des coordonnées valides', (_id, { venue: { location } }) => {
    expect(location.latitude).toBeGreaterThanOrEqual(-90);
    expect(location.latitude).toBeLessThanOrEqual(90);
    expect(location.longitude).toBeGreaterThanOrEqual(-180);
    expect(location.longitude).toBeLessThanOrEqual(180);
  });
});
