import { DatePipe } from '@angular/common';
import { Component, ElementRef, input, output, viewChild } from '@angular/core';

import { Show } from '../../../../core/shows/show';

/**
 * Modale de détail d'un spectacle, sur un `<dialog>` natif ouvert par `open()`.
 *
 * `closed` est émis à chaque fermeture, quel qu'en soit le moyen (bouton Fermer, Échap,
 * clic sur le fond) : sa seule source est l'événement `close` du `<dialog>`.
 */
@Component({
  selector: 'app-show-details',
  templateUrl: './show-details.html',
  styleUrl: './show-details.css',
  imports: [DatePipe],
})
export class ShowDetails {
  readonly show = input.required<Show>();
  readonly closed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  /** Ouvre la modale : focus piégé, Échap et `::backdrop` gérés par le navigateur. */
  open(): void {
    this.dialog().nativeElement.showModal();
  }

  close(): void {
    this.dialog().nativeElement.close();
  }

  /** Ferme sur un clic dans le fond : seul le `<dialog>` lui-même en est alors la cible. */
  protected onDialogClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }
}
