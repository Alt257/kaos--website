import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { Show } from '../../../core/shows/show';
import { toICalendar } from '../../../core/shows/show-calendar';
import { ShowRepository } from '../../../core/shows/show-repository';
import { aShow } from '../../../core/shows/testing/show.fixtures';
import { ShowsStore } from '../shows-store';
import { stubDialog } from '../testing/stub-dialog';
import { ShowDetailsDialog } from './show-details-dialog';

const SHOW = aShow({ id: 'first', title: 'Premier cabaret' });

describe('ShowDetailsDialog', () => {
  let fixture: ComponentFixture<ShowDetailsDialog>;
  let store: ShowsStore;
  let restoreDialog: () => void;
  /** Bouton extérieur à la modale, focalisé avant son ouverture. */
  let opener: HTMLButtonElement;

  const query = <T extends Element>(selector: string): T => {
    const element: T | null = fixture.nativeElement.querySelector(selector);
    if (element === null) {
      throw new Error(`Élément introuvable : ${selector}`);
    }
    return element;
  };

  const select = async (show: Show): Promise<void> => {
    opener.focus();
    store.select(show);
    await fixture.whenStable();
  };

  /** Ferme la modale par son bouton Fermer, qui a alors le focus, puis attend le rendu. */
  const close = async (): Promise<void> => {
    const button = query<HTMLButtonElement>('.show-details__close');
    button.focus();
    button.click();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    restoreDialog = stubDialog();
    opener = document.createElement('button');
    document.body.append(opener);
    document.body.style.overflow = 'auto';

    await TestBed.configureTestingModule({
      imports: [ShowDetailsDialog],
      providers: [
        ShowsStore,
        { provide: ShowRepository, useValue: { upcomingShows: () => of([SHOW]) } },
      ],
    }).compileComponents();

    store = TestBed.inject(ShowsStore);
    fixture = TestBed.createComponent(ShowDetailsDialog);
    await fixture.whenStable();
  });

  afterEach(() => {
    restoreDialog();
    opener.remove();
    document.body.style.overflow = '';
  });

  it("n'affiche rien et laisse le défilement libre sans sélection", () => {
    expect(fixture.nativeElement.querySelector('dialog')).toBeNull();
    expect(document.body.style.overflow).toBe('auto');
  });

  it('ouvre la modale du spectacle sélectionné', async () => {
    await select(SHOW);

    expect(query<HTMLDialogElement>('dialog').open).toBe(true);
    expect(query('.show-details__title').textContent).toContain('Premier cabaret');
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledOnce();
  });

  it('retire la modale et la sélection à la fermeture', async () => {
    await select(SHOW);
    await close();

    expect(fixture.nativeElement.querySelector('dialog')).toBeNull();
    expect(store.selectedShow()).toBeUndefined();
  });

  it("rend le focus à l'élément d'origine à la fermeture", async () => {
    await select(SHOW);
    await close();

    expect(document.activeElement).toBe(opener);
  });

  describe('blocage du défilement', () => {
    it('bloque le défilement de la page tant que la modale est ouverte', async () => {
      await select(SHOW);

      expect(document.body.style.overflow).toBe('hidden');
    });

    it('restaure le défilement d’origine à la fermeture', async () => {
      await select(SHOW);
      await close();

      expect(document.body.style.overflow).toBe('auto');
    });

    it('restaure le défilement d’origine à la destruction modale ouverte', async () => {
      await select(SHOW);

      fixture.destroy();

      expect(document.body.style.overflow).toBe('auto');
    });

    it('ne touche pas au défilement à la destruction sans modale ouverte', () => {
      fixture.destroy();

      expect(document.body.style.overflow).toBe('auto');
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

    it('télécharge le fichier .ics du spectacle', async () => {
      await select(SHOW);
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
});
