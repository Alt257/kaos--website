import { Component, DestroyRef, DOCUMENT, effect, inject, viewChild } from '@angular/core';

import { Show } from '../../../core/shows/show';
import { toICalendar } from '../../../core/shows/show-calendar';
import { ShowDetails } from '../components/show-details/show-details';
import { ShowsStore } from '../shows-store';

/**
 * Affiche le détail du spectacle sélectionné dans le `ShowsStore`.
 *
 * Tant que la modale est ouverte, le défilement de la page est bloqué ; à la fermeture,
 * le focus revient sur l'élément d'origine.
 */
@Component({
  selector: 'app-show-details-dialog',
  imports: [ShowDetails],
  templateUrl: './show-details-dialog.html',
})
export class ShowDetailsDialog {
  protected readonly store = inject(ShowsStore);

  private readonly details = viewChild(ShowDetails);

  private readonly document = inject(DOCUMENT);

  /** Élément focalisé à l'ouverture (le bouton de la carte d'origine), refocalisé à la fermeture. */
  private returnFocusTo: HTMLElement | undefined;

  /**
   * Valeur de `body.style.overflow` avant le blocage du défilement, `undefined` hors modale.
   * Style inline : l'encapsulation des styles du composant ne peut pas cibler `body`.
   */
  private bodyOverflowBeforeLock: string | undefined;

  constructor() {
    // Ouvre la modale dès que son instance est rendue par le bloc `@if (store.selectedShow())`.
    effect(() => {
      const details = this.details();
      if (details) {
        this.open(details);
      }
    });

    // Ne laisse pas la page bloquée si le composant est détruit modale ouverte.
    inject(DestroyRef).onDestroy(() => this.unlockScroll());
  }

  private open(details: ShowDetails): void {
    // À lire avant `open()`, qui déplace le focus dans la modale.
    const active = this.document.activeElement;
    this.returnFocusTo = active instanceof HTMLElement ? active : undefined;
    this.lockScroll();
    details.open();
  }

  protected onClosed(): void {
    this.store.clearSelection();
    this.unlockScroll();
    this.returnFocusTo?.focus();
    this.returnFocusTo = undefined;
  }

  /** Télécharge le spectacle au format iCalendar (`kaos-<id>.ics`) via un lien temporaire. */
  protected downloadCalendar(show: Show): void {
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

  private lockScroll(): void {
    const style = this.document.body.style;
    this.bodyOverflowBeforeLock ??= style.overflow;
    style.overflow = 'hidden';
  }

  private unlockScroll(): void {
    if (this.bodyOverflowBeforeLock !== undefined) {
      this.document.body.style.overflow = this.bodyOverflowBeforeLock;
      this.bodyOverflowBeforeLock = undefined;
    }
  }
}
