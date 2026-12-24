import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ShareSite } from './features/share-site/share-site/share-site';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ShareSite],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('kaos-website');
}
