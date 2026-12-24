import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QrCode } from './qr-code';
import { QrCodeGenerator } from './qr-code-generator';

describe('QrCodeGenerator', () => {
  it('génère une matrice 2D carrée valide', () => {
    const matrix = QrCodeGenerator.generateMatrix('https://kaos-impro.fr');
    expect(matrix.length).toBeGreaterThan(0);
    expect(matrix[0].length).toBe(matrix.length);
  });

  it('génère un chemin SVG non vide', () => {
    const matrix = QrCodeGenerator.generateMatrix('https://kaos-impro.fr');
    const { path, size } = QrCodeGenerator.generateSvgPath(matrix);
    expect(size).toBe(matrix.length);
    expect(path).toContain('M');
    expect(path).toContain('h1v1h-1z');
  });
});

describe('QrCode Component', () => {
  let fixture: ComponentFixture<QrCode>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QrCode],
    }).compileComponents();

    fixture = TestBed.createComponent(QrCode);
  });

  it('affiche un élément SVG avec le QR code', async () => {
    fixture.componentRef.setInput('value', 'https://kaos-impro.fr');
    fixture.detectChanges();
    await fixture.whenStable();

    const svgEl = fixture.nativeElement.querySelector('svg');
    expect(svgEl).not.toBeNull();
    expect(svgEl?.getAttribute('aria-label')).toBe('QR Code');

    const pathEl = fixture.nativeElement.querySelector('path');
    expect(pathEl?.getAttribute('d')).toBeTruthy();
  });
});
