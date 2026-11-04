import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UPCOMING_SHOWS_MOCK } from '../../core/shows/shows.mock';
import { Home } from './home';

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

describe('Home', () => {
  let component: Home;
  let fixture: ComponentFixture<Home>;
  let restoreDialog: () => void;

  const query = <T extends Element>(selector: string): T => {
    const element: T | null = fixture.nativeElement.querySelector(selector);
    if (element === null) {
      throw new Error(`Élément introuvable : ${selector}`);
    }
    return element;
  };
  const details = (): HTMLElement | null => fixture.nativeElement.querySelector('app-show-details');

  /** Clique sur le bouton de surimpression d'une carte, puis attend le rendu de la modale. */
  const select = async (cardSelector: string): Promise<HTMLButtonElement> => {
    const button = query<HTMLButtonElement>(`${cardSelector} .show-card__button`);
    button.focus();
    button.click();
    await fixture.whenStable();
    return button;
  };

  /** Ferme la modale par son bouton Fermer, puis attend le rendu. */
  const closeDetails = async (): Promise<void> => {
    query<HTMLButtonElement>('.show-details__close').click();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    restoreDialog = stubDialog();

    await TestBed.configureTestingModule({
      imports: [Home],
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => restoreDialog());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it("n'affiche pas de modale tant qu'aucun spectacle n'est sélectionné", () => {
    expect(details()).toBeNull();
  });

  describe('sélection d’un spectacle', () => {
    const [nextShow, secondShow] = UPCOMING_SHOWS_MOCK;

    it('ouvre la modale du prochain spectacle depuis la carte compacte', async () => {
      await select('.hero__next-show app-show-card');

      expect(details()).not.toBeNull();
      expect(query('dialog').getAttribute('aria-labelledby')).toBe(
        `show-details__title-${nextShow.id}`,
      );
      expect(query('.show-details__title').textContent).toContain(nextShow.title);
      expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledOnce();
      expect(query<HTMLDialogElement>('dialog').open).toBe(true);
    });

    it('ouvre la modale du spectacle choisi dans la liste', async () => {
      await select(`#every-next-shows #show-card__${secondShow.id}`);

      expect(query('dialog').getAttribute('aria-labelledby')).toBe(
        `show-details__title-${secondShow.id}`,
      );
      expect(query('.show-details__title').textContent).toContain(secondShow.title);
      expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledOnce();
    });

    it('retire la modale à sa fermeture', async () => {
      await select(`#every-next-shows #show-card__${secondShow.id}`);
      await closeDetails();

      expect(details()).toBeNull();
    });
  });

  describe('retour du focus', () => {
    it('rend le focus au bouton de la carte compacte à la fermeture', async () => {
      const button = await select('.hero__next-show app-show-card');
      query<HTMLButtonElement>('.show-details__close').focus();

      await closeDetails();

      expect(document.activeElement).toBe(button);
    });

    it('rend le focus au bouton de la carte de la liste à la fermeture', async () => {
      const [, secondShow] = UPCOMING_SHOWS_MOCK;
      const button = await select(`#every-next-shows #show-card__${secondShow.id}`);
      query<HTMLButtonElement>('.show-details__close').focus();

      await closeDetails();

      expect(document.activeElement).toBe(button);
    });
  });

  describe('blocage du défilement', () => {
    const cardSelector = '.hero__next-show app-show-card';

    beforeEach(() => {
      document.body.style.overflow = 'auto';
    });

    afterEach(() => {
      document.body.style.overflow = '';
    });

    it('bloque le défilement de la page tant que la modale est ouverte', async () => {
      await select(cardSelector);

      expect(document.body.style.overflow).toBe('hidden');
    });

    it('restaure le défilement d’origine à la fermeture', async () => {
      await select(cardSelector);
      await closeDetails();

      expect(document.body.style.overflow).toBe('auto');
    });

    it('restaure le défilement d’origine si la page est détruite modale ouverte', async () => {
      await select(cardSelector);

      fixture.destroy();

      expect(document.body.style.overflow).toBe('auto');
    });

    it('ne touche pas au défilement à la destruction sans modale ouverte', () => {
      fixture.destroy();

      expect(document.body.style.overflow).toBe('auto');
    });
  });
});
