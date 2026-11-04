import { DatePipe, DOCUMENT } from '@angular/common';
import { Component, computed, ElementRef, inject, input, output, viewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

import { Show } from '../../../../core/shows/show';
import { toICalendar } from '../../../../core/shows/show-calendar';
import { osmEmbedUrl, osmLinkUrl } from './osm-urls';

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

  private readonly sanitizer = inject(DomSanitizer);
  private readonly document = inject(DOCUMENT);

  /**
   * URL de la carte intégrée. Le contournement du sanitizer est sûr : l'URL est construite
   * uniquement à partir des coordonnées numériques du lieu, sur une origine fixe.
   */
  protected readonly mapUrl = computed(() =>
    this.sanitizer.bypassSecurityTrustResourceUrl(osmEmbedUrl(this.show().venue.location)),
  );
  protected readonly mapLinkUrl = computed(() => osmLinkUrl(this.show().venue.location));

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

  /** Télécharge le spectacle au format iCalendar (`kaos-<id>.ics`) via un lien temporaire. */
  protected addToCalendar(): void {
    const show = this.show();
    const blob = new Blob([toICalendar(show)], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = this.document.createElement('a');
    link.href = url;
    link.download = `kaos-${show.id}.ics`;
    this.document.body.append(link);
    try {
      link.click();
    } finally {
      link.remove();
      URL.revokeObjectURL(url);
    }
  }
}
