import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Show } from '../../../../core/shows/show';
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
});
