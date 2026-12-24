import { Component, input, output } from '@angular/core';

/** Bouton flottant qui ouvre le QR code du site. */
@Component({
  selector: 'app-qr-fab',
  templateUrl: './qr-fab.html',
  styleUrl: './qr-fab.css',
})
export class QrFab {
  /** `true` quand la modale associée est ouverte. */
  readonly expanded = input.required<boolean>();
  readonly pressed = output<void>();
}
