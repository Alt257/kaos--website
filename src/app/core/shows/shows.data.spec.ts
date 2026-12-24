import { SHOWS } from './shows.data';

describe('SHOWS', () => {
  const shows = SHOWS.map((show) => [show.id, show] as const);
  const remainingShows = SHOWS.filter(({ id }) => id >= 'kab-270301');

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

  it('a un show le premier mardi de chaque mois restant de 2027, à la même heure que février', () => {
    expect(remainingShows.map(({ id }) => id)).toEqual([
      'kab-270302',
      'kab-270406',
      'kab-270504',
      'kab-270601',
      'kab-270706',
      'kab-270803',
      'kab-270907',
      'kab-271005',
      'kab-271102',
      'kab-271207',
    ]);

    const formatTime = (date: Date) =>
      new Intl.DateTimeFormat('en-GB', {
        timeZone: 'America/Toronto',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }).format(date);

    for (const show of remainingShows) {
      const datePart = show.id.slice(4);
      const year = 2000 + Number(datePart.slice(0, 2));
      const month = Number(datePart.slice(2, 4));
      const day = Number(datePart.slice(4, 6));
      const calendarDate = new Date(Date.UTC(year, month - 1, day));

      expect(calendarDate.getUTCDay()).toBe(2);
      expect(day).toBeLessThanOrEqual(7);
      expect(formatTime(show.startAt)).toBe('19:30');
      expect(formatTime(show.endAt)).toBe('21:15');
      expect(show.title).toBe(SHOWS[1].title);
      expect(show.description).toBe(SHOWS[1].description);
    }
  });
});
