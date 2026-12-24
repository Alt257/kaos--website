import { TestBed } from '@angular/core/testing';

import { PresentationText } from './presentation-text';

describe('PresentationText', () => {
  it('affiche le titre et le texte mis en forme', async () => {
    const fixture = TestBed.createComponent(PresentationText);
    fixture.componentRef.setInput('presentation', {
      title: 'La troupe',
      body: 'Du **jeu**\nsur scène',
    });
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    expect(host.querySelector('.section-label')?.textContent).toBe('La troupe');
    expect(host.querySelector('app-rich-text strong')?.textContent).toBe('jeu');
    expect(host.querySelectorAll('app-rich-text br')).toHaveLength(1);
  });
});
