import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { QrFab } from './shared/components/qr-fab/qr-fab';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, QrFab],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('kaos-website');
}
