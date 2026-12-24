import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewsContent } from '../../news.data';
import { NewsArticle } from './news-article';

const NEWS: NewsContent = {
  label: 'Bientôt',
  title: 'Nouvelle saison',
  body: 'Premier paragraphe\n\nSecond **important**',
  emojis: '🎭',
};

describe('NewsArticle', () => {
  let fixture: ComponentFixture<NewsArticle>;
  const text = (selector: string): string | undefined =>
    fixture.nativeElement.querySelector(selector)?.textContent?.trim();

  const render = async (news: NewsContent): Promise<void> => {
    fixture.componentRef.setInput('news', news);
    await fixture.whenStable();
  };

  beforeEach(() => {
    fixture = TestBed.createComponent(NewsArticle);
  });

  it("affiche l'accroche, le titre, le texte et les emojis", async () => {
    await render(NEWS);

    expect(text('.section-label')).toBe('Bientôt');
    expect(text('h2')).toBe('Nouvelle saison');
    expect(fixture.nativeElement.querySelectorAll('app-rich-text p')).toHaveLength(2);
    expect(text('app-rich-text strong')).toBe('important');
    expect(text('.news-article__emojis')).toBe('🎭');
  });

  it("n'affiche pas de ligne d'emojis quand il n'y en a pas", async () => {
    await render({ ...NEWS, emojis: undefined });

    expect(text('.news-article__emojis')).toBeUndefined();
  });
});
