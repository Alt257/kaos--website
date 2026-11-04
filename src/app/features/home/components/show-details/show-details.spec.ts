import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Show } from '../../../../core/shows/show';
import { toICalendar } from '../../../../core/shows/show-calendar';
import { ShowDetails } from './show-details';

const SHOW: Show = {
  id: 'brassee-2026-11-03',
  title: 'Cabaret KAOS',
  startAt: new Date('2026-11-03T19:30'),
  endAt: new Date('2026-11-03T21:10'),
  description: "Cabaret d'impro avec une surprise en 2ième partie !",
  url: 'https://www.labrassee.cafe/scene',
  venue: {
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
  },
};

registerLocaleData(localeFr, 'fr');

/**
 * jsdom n'implémente pas `showModal()` / `close()` : `showModal` pose l'attribut `open`,
 * `close` le retire et dispatche `close`, comme le navigateur.
 */
function stubDialog(): () => void {
  const prototype = HTMLDialogElement.prototype;
  const { showModal, close } = prototype;

  prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  });
  prototype.close = vi.fn(function (this: HTMLDialogElement) {
    if (this.hasAttribute('open')) {
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    }
  });

  return () => {
    prototype.showModal = showModal;
    prototype.close = close;
  };
}

describe('ShowDetails', () => {
  let fixture: ComponentFixture<ShowDetails>;
  let restoreDialog: () => void;
  let closedCount: number;

  const query = <T extends Element>(selector: string): T => {
    const element: T | null = fixture.nativeElement.querySelector(selector);
    if (element === null) {
      throw new Error(`Élément introuvable : ${selector}`);
    }
    return element;
  };
  const dialog = () => query<HTMLDialogElement>('dialog');

  beforeEach(async () => {
    restoreDialog = stubDialog();

    await TestBed.configureTestingModule({
      imports: [ShowDetails],
      providers: [{ provide: LOCALE_ID, useValue: 'fr' }],
    }).compileComponents();

    fixture = TestBed.createComponent(ShowDetails);
    fixture.componentRef.setInput('show', SHOW);
    await fixture.whenStable();

    closedCount = 0;
    fixture.componentInstance.closed.subscribe(() => closedCount++);
    fixture.componentInstance.open();
  });

  afterEach(() => restoreDialog());

  it('ouvre le <dialog> en modale', () => {
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledOnce();
    expect(dialog().open).toBe(true);
  });

  it('référence le titre par aria-labelledby', () => {
    const labelledBy = dialog().getAttribute('aria-labelledby');

    expect(labelledBy).toBe(`show-details__title-${SHOW.id}`);
    expect(query(`#${labelledBy}`).textContent).toContain(SHOW.title);
  });

  it('émet la fermeture au clic sur le bouton Fermer', () => {
    const button = query<HTMLButtonElement>('.show-details__close');

    expect(button.type).toBe('button');
    expect(button.getAttribute('aria-label')).toBe('Fermer');

    button.click();

    expect(closedCount).toBe(1);
    expect(dialog().open).toBe(false);
  });

  it('émet la fermeture au clic sur le fond', () => {
    dialog().click();

    expect(closedCount).toBe(1);
  });

  it("n'émet rien au clic dans le contenu", () => {
    query<HTMLElement>('.show-details__panel').click();
    query<HTMLElement>('.show-details__title').click();

    expect(closedCount).toBe(0);
    expect(dialog().open).toBe(true);
  });

  it('émet la fermeture sur un événement close natif (Échap)', () => {
    dialog().dispatchEvent(new Event('close'));

    expect(closedCount).toBe(1);
  });

  describe('contenu', () => {
    const text = (selector: string) => query(selector).textContent?.replace(/\s+/g, ' ').trim();

    it('affiche le titre', () => {
      expect(text('.show-details__title')).toBe('Cabaret KAOS');
    });

    it('affiche la date et les horaires', () => {
      expect(text('.show-details__when')).toBe('mardi 3 novembre 2026 · 19:30 – 21:10');
    });

    it('affiche le lieu et la description', () => {
      expect(text('.show-details__venue-name')).toBe('Café la Brassée');
      expect(text('.show-details__description')).toBe(SHOW.description);
    });

    it("affiche l'adresse complète dans une balise <address>", () => {
      expect(text('address.show-details__address')).toBe(
        '2522 rue Beaubien Est Montréal QC H1Y 1G2 Canada',
      );
    });

    it("omet la province et le pays quand l'adresse n'en a pas", async () => {
      fixture.componentRef.setInput('show', {
        ...SHOW,
        venue: {
          ...SHOW.venue,
          address: { street: '1 rue Test', postalCode: '75001', city: 'Paris' },
        },
      });
      await fixture.whenStable();

      expect(text('.show-details__address')).toBe('1 rue Test Paris 75001');
    });

    it('lie le lieu à son site, dans une nouvelle fenêtre', () => {
      const link = query<HTMLAnchorElement>('.show-details__venue-link');

      expect(link.textContent?.trim()).toBe('Visitez le site');
      expect(link.getAttribute('href')).toBe(SHOW.venue.url);
      expect(link.target).toBe('_blank');
      expect(link.rel).toBe('noopener noreferrer');
      expect(link.getAttribute('aria-label')).toContain('(nouvelle fenêtre)');
    });
  });

  describe('ajout à l’agenda', () => {
    const OBJECT_URL = 'blob:http://localhost/kaos-ics';
    const button = () => query<HTMLButtonElement>('.show-details__actions .button--primary');

    let createObjectURL: ReturnType<typeof vi.fn<(blob: Blob) => string>>;
    let revokeObjectURL: ReturnType<typeof vi.fn<(url: string) => void>>;
    let clickedLinks: HTMLAnchorElement[];

    beforeEach(() => {
      // Seule l'horloge `Date` est simulée : DTSTAMP est ainsi reproductible.
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date('2026-10-01T12:00:00Z'));

      // `URL.createObjectURL` / `revokeObjectURL` sont absents de jsdom.
      createObjectURL = vi.fn<(blob: Blob) => string>(() => OBJECT_URL);
      revokeObjectURL = vi.fn<(url: string) => void>();
      vi.stubGlobal(
        'URL',
        Object.assign(class extends URL {}, { createObjectURL, revokeObjectURL }),
      );

      clickedLinks = [];
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
        this: HTMLAnchorElement,
      ) {
        clickedLinks.push(this);
      });
    });

    afterEach(() => {
      vi.useRealTimers();
      vi.unstubAllGlobals();
      vi.restoreAllMocks();
    });

    it('affiche le bouton « Ajouter à mon agenda »', () => {
      expect(button().type).toBe('button');
      expect(button().classList).toContain('button');
      expect(button().textContent?.trim()).toBe('Ajouter à mon agenda');
    });

    it('télécharge le fichier .ics du spectacle', async () => {
      button().click();

      expect(createObjectURL).toHaveBeenCalledOnce();
      const [blob] = createObjectURL.mock.calls[0];
      expect(blob).toBeInstanceOf(Blob);
      expect(blob.type).toBe('text/calendar;charset=utf-8');
      expect(await blob.text()).toBe(toICalendar(SHOW));

      expect(clickedLinks).toHaveLength(1);
      const [link] = clickedLinks;
      expect(link.getAttribute('href')).toBe(OBJECT_URL);
      expect(link.getAttribute('download')).toBe(`kaos-${SHOW.id}.ics`);
      expect(link.isConnected).toBe(false);

      expect(revokeObjectURL).toHaveBeenCalledExactlyOnceWith(OBJECT_URL);
    });
  });

  describe('carte', () => {
    const frame = () => query<HTMLIFrameElement>('iframe.show-details__map-frame');

    it('centre la carte intégrée sur les coordonnées du lieu', () => {
      const src = new URL(frame().src);

      expect(src.origin + src.pathname).toBe('https://www.openstreetmap.org/export/embed.html');
      expect(src.searchParams.get('marker')).toBe('45.5492,-73.5912');
    });

    it('décrit la carte par un title et la charge en différé', () => {
      expect(frame().title).toBe('Carte : Café la Brassée');
      expect(frame().getAttribute('loading')).toBe('lazy');
    });

    it('suit le lieu quand le spectacle change', async () => {
      fixture.componentRef.setInput('show', {
        ...SHOW,
        venue: { ...SHOW.venue, location: { latitude: -33.8568, longitude: 151.2153 } },
      });
      await fixture.whenStable();

      expect(new URL(frame().src).searchParams.get('marker')).toBe('-33.8568,151.2153');
    });

    it('lie le lieu à OpenStreetMap, dans une nouvelle fenêtre', () => {
      const link = query<HTMLAnchorElement>('.show-details__map-link');
      const href = new URL(link.href);

      expect(link.textContent?.trim()).toBe('Ouvrir dans OpenStreetMap');
      expect(href.searchParams.get('mlat')).toBe('45.5492');
      expect(href.searchParams.get('mlon')).toBe('-73.5912');
      expect(link.target).toBe('_blank');
      expect(link.rel).toBe('noopener noreferrer');
      expect(link.getAttribute('aria-label')).toContain('(nouvelle fenêtre)');
    });
  });
});
