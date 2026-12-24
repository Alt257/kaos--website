import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RichText } from './rich-text';

describe('RichText', () => {
  let fixture: ComponentFixture<RichText>;
  const host = (): HTMLElement => fixture.nativeElement;

  const render = async (markdown: string): Promise<void> => {
    fixture.componentRef.setInput('markdown', markdown);
    await fixture.whenStable();
  };

  beforeEach(() => {
    fixture = TestBed.createComponent(RichText);
  });

  it('sépare les paragraphes par une ligne vide', async () => {
    await render('Premier\n\nSecond');

    const paragraphs = [...host().querySelectorAll('p')].map((p) => p.textContent);
    expect(paragraphs).toEqual(['Premier', 'Second']);
  });

  it('rend le gras et les retours à la ligne simples', async () => {
    await render('Une dose de **K.A.O.S.**\nsur scène');

    expect(host().querySelector('strong')?.textContent).toBe('K.A.O.S.');
    expect(host().querySelectorAll('p br')).toHaveLength(1);
  });

  it('retire le HTML dangereux', async () => {
    await render('Texte <img src="x" onerror="alert(1)"><script>alert(1)</script>');

    expect(host().textContent).toContain('Texte');
    expect(host().querySelector('script')).toBeNull();
    expect(host().querySelector('[onerror]')).toBeNull();
  });
});
