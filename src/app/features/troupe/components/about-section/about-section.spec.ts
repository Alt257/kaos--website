import { TestBed } from '@angular/core/testing';

import { AboutSection } from './about-section';

describe('AboutSection', () => {
  it("affiche l'accroche, le titre et chaque point fort, dans l'ordre", async () => {
    const fixture = TestBed.createComponent(AboutSection);
    fixture.componentRef.setInput('about', {
      label: 'Impro',
      title: 'Qui sommes-nous ?',
      highlights: [
        { title: 'Surprise', body: 'Un **animateur** différent' },
        { title: 'Public', body: 'Invité à jouer' },
      ],
    });
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const texts = (selector: string) =>
      [...host.querySelectorAll(selector)].map((element) => element.textContent?.trim());

    expect(texts('.section-label')).toEqual(['Impro']);
    expect(texts('#about h2')).toEqual(['Qui sommes-nous ?']);
    expect(texts('article h3')).toEqual(['Surprise', 'Public']);
    expect(texts('article app-rich-text')).toEqual(['Un animateur différent', 'Invité à jouer']);
  });
});
