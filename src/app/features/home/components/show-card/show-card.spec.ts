import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Show } from '../../../../core/shows/show';
import { ShowCard } from './show-card';

const SHOW: Show = {
  id: 'brassee-2026-10-06',
  title: 'Cabaret KAOS-tik !',
  startAt: new Date('2026-10-06T19:30'),
  endAt: new Date('2026-10-06T21:10'),
  description: "Cabaret d'impro avec une surprise en 2ième partie !",
  url: 'https://www.labrassee.cafe/scene',
  venue: {
    name: 'Café la Brassée',
    url: 'https://www.labrassee.cafe/',
    address: { street: '2522 rue Beaubien Est', postalCode: 'H1Y 1G2', city: 'Montréal' },
    location: { latitude: 45.5492, longitude: -73.5912 },
  },
};

describe('ShowCard', () => {
  let fixture: ComponentFixture<ShowCard>;

  const card = () => fixture.nativeElement.querySelector('article');
  const query = (selector: string) => fixture.nativeElement.querySelector(selector);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShowCard],
    }).compileComponents();

    fixture = TestBed.createComponent(ShowCard);
    fixture.componentRef.setInput('show', SHOW);
    await fixture.whenStable();
  });

  it('rend la date et le titre du spectacle', () => {
    expect(query('.show-card__day').textContent).toContain('6');
    expect(query('.show-card__month').textContent?.toLowerCase()).toContain('oct');
    expect(query('.show-card__title').textContent).toContain('Cabaret KAOS-tik !');
  });

  it('lie le lieu à son site', () => {
    expect(query('.show-card__venue-link').getAttribute('href')).toBe(SHOW.venue.url);
  });

  it('affiche la description dans la variante par défaut', () => {
    expect(card().classList.contains('show-card--compact')).toBe(false);
    expect(query('.show-card__description')).not.toBeNull();
  });

  it('masque la description dans la variante compacte', async () => {
    fixture.componentRef.setInput('variant', 'compact');
    await fixture.whenStable();

    expect(card().classList.contains('show-card--compact')).toBe(true);
    expect(query('.show-card__description')).toBeNull();
  });

  describe('sélection', () => {
    const button = (): HTMLButtonElement => query('.show-card__button');
    const emitted = () => {
      const shows: Show[] = [];
      fixture.componentInstance.selected.subscribe((show) => shows.push(show));
      return shows;
    };

    for (const variant of ['default', 'compact'] as const) {
      describe(`variante ${variant}`, () => {
        beforeEach(async () => {
          fixture.componentRef.setInput('variant', variant);
          await fixture.whenStable();
        });

        it('rend un bouton libellé couvrant la carte', () => {
          expect(button()).not.toBeNull();
          expect(button().type).toBe('button');
          expect(button().getAttribute('aria-label')).toBe('Voir le détail de Cabaret KAOS-tik !');
        });

        it('émet le spectacle au clic sur la carte', () => {
          const shows = emitted();

          button().click();

          expect(shows).toEqual([SHOW]);
        });
      });
    }

    it("n'émet rien au clic sur le lien du lieu", () => {
      const shows = emitted();
      const venueLink: HTMLAnchorElement = query('.show-card__venue-link');

      venueLink.click();

      expect(shows).toEqual([]);
      expect(venueLink.target).toBe('_blank');
      expect(venueLink.getAttribute('href')).toBe(SHOW.venue.url);
    });
  });
});
