import { Component, input, output } from '@angular/core';

import { QrCode } from '../qr-code/qr-code';

/** Modale qui affiche une URL et son QR code. */
@Component({
  selector: 'app-qr-dialog',
  templateUrl: './qr-dialog.html',
  styleUrl: './qr-dialog.css',
  imports: [QrCode],
})
export class QrDialog {
  readonly url = input.required<string>();
  /** `true` juste après une copie réussie. */
  readonly copied = input.required<boolean>();
  readonly closed = output<void>();
  readonly copyRequested = output<void>();

  /** Ferme sur un clic dans le fond, pas dans la modale elle-même. */
  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closed.emit();
    }
  }
}
