import { Component, input } from '@angular/core';

import { RichText } from '../../../../shared/components/rich-text/rich-text';
import { NewsContent } from '../../news.data';

@Component({
  selector: 'app-news-article',
  imports: [RichText],
  templateUrl: './news-article.html',
  styleUrl: './news-article.css',
})
export class NewsArticle {
  readonly news = input.required<NewsContent>();
}
