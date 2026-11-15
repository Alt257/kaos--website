import { aShow, aVenue } from './show.fixtures';

describe('fixtures des spectacles', () => {
  it('aShow() renvoie un spectacle qui se termine après avoir commencé', () => {
    const show = aShow();

    expect(show.endAt.getTime()).toBeGreaterThan(show.startAt.getTime());
  });

  it('aShow() applique les surcharges', () => {
    expect(aShow({ id: 'other', title: 'Autre' })).toMatchObject({ id: 'other', title: 'Autre' });
  });

  it('aVenue() renvoie un lieu avec une adresse complète et des coordonnées valides', () => {
    const { address, location } = aVenue();

    expect(address.street).not.toBe('');
    expect(address.postalCode).not.toBe('');
    expect(address.city).not.toBe('');
    expect(Math.abs(location.latitude)).toBeLessThanOrEqual(90);
    expect(Math.abs(location.longitude)).toBeLessThanOrEqual(180);
  });

  it('aVenue() applique les surcharges', () => {
    expect(aVenue({ name: 'Autre lieu' }).name).toBe('Autre lieu');
  });
});
