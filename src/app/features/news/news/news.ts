import { Component } from '@angular/core';

import { NewsArticle } from '../components/news-article/news-article';
import { CURRENT_NEWS } from '../news.data';

/** Actualité en cours de la troupe. */
@Component({
  selector: 'app-news',
  imports: [NewsArticle],
  template: `<app-news-article [news]="news" />`,
})
export class News {
  protected readonly news = CURRENT_NEWS;
}
