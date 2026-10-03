import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QrFab } from './qr-fab';

describe('QrFab', () => {
  let fixture: ComponentFixture<QrFab>;
  let component: QrFab;

  const getFabButton = (): HTMLButtonElement | null =>
    fixture.nativeElement.querySelector('.qr-fab-btn');

  const getModalBackdrop = (): HTMLElement | null =>
    fixture.nativeElement.querySelector('.qr-modal-backdrop');

  const getModalDialog = (): HTMLElement | null => fixture.nativeElement.querySelector('.qr-modal');

  const getCloseButton = (): HTMLButtonElement | null =>
    fixture.nativeElement.querySelector('.qr-modal__close-btn');

  const getCopyButton = (): HTMLButtonElement | null =>
    fixture.nativeElement.querySelector('.qr-modal__copy-btn');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QrFab],
    }).compileComponents();

    fixture = TestBed.createComponent(QrFab);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('affiche le bouton FAB au chargement avec la modale fermée', () => {
    const fab = getFabButton();
    expect(fab).not.toBeNull();
    expect(fab?.getAttribute('aria-expanded')).toBe('false');
    expect(getModalBackdrop()).toBeNull();
  });

  it("ouvre la modale lors d'un clic sur le bouton FAB", async () => {
    const fab = getFabButton();
    fab?.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(getModalBackdrop()).not.toBeNull();
    expect(getModalDialog()).not.toBeNull();
    expect(fab?.getAttribute('aria-expanded')).toBe('true');

    // Vérifie la présence du QR code et du titre
    const qrCode = fixture.nativeElement.querySelector('app-qr-code');
    expect(qrCode).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.qr-modal__title')?.textContent).toContain(
      'Scanner pour visiter le site',
    );
  });

  it('ferme la modale lors du clic sur le bouton de fermeture', async () => {
    getFabButton()?.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const closeBtn = getCloseButton();
    expect(closeBtn).not.toBeNull();

    closeBtn?.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(getModalBackdrop()).toBeNull();
  });

  it('ferme la modale lors du clic sur le backdrop', async () => {
    getFabButton()?.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const backdrop = getModalBackdrop();
    backdrop?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(getModalBackdrop()).toBeNull();
  });

  it('ne ferme pas la modale lors d’un clic sur le contenu du dialogue', async () => {
    getFabButton()?.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const modalDialog = getModalDialog();
    modalDialog?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(getModalBackdrop()).not.toBeNull();
  });

  it('ferme la modale lors de la pression sur Escape', async () => {
    getFabButton()?.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(getModalBackdrop()).not.toBeNull();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(getModalBackdrop()).toBeNull();
  });

  it('utilise l’URL personnalisée fournie en input', async () => {
    const customUrl = 'https://kaos-impro.fr/spectacles';
    fixture.componentRef.setInput('url', customUrl);
    fixture.detectChanges();
    await fixture.whenStable();

    getFabButton()?.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const urlDisplay = fixture.nativeElement.querySelector('.qr-modal__url');
    expect(urlDisplay?.textContent).toContain(customUrl);
  });

  it('copie l’URL dans le presse-papier lors du clic sur le bouton de copie', async () => {
    let copiedText = '';
    const writeTextSpy = vi.fn().mockImplementation(async (text: string) => {
      copiedText = text;
      return Promise.resolve();
    });

    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextSpy },
      configurable: true,
      writable: true,
    });

    fixture.componentRef.setInput('url', 'https://kaos-impro.fr');
    getFabButton()?.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const copyBtn = getCopyButton();
    await component.copyUrl();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(copiedText).toBe('https://kaos-impro.fr');
    expect(copyBtn?.textContent).toContain('Lien copié');
  });
});
