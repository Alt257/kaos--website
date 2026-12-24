import { DOCUMENT } from '@angular/common';
import { Component, computed, DestroyRef, effect, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Show } from '../../core/shows/show';
import { ShowRepository } from '../../core/shows/show-repository';
import { ShowCard } from '../../features/home/components/show-card/show-card';
import { ShowDetails } from '../../features/home/components/show-details/show-details';

@Component({
  selector: 'app-home',
  imports: [ShowCard, ShowDetails],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly upcomingShows = toSignal(inject(ShowRepository).upcomingShows(), {
    initialValue: [],
  });

  protected readonly nextShow = computed(() => this.upcomingShows().at(0));

  protected readonly hasShows = computed(() => this.upcomingShows().length > 0);
  protected readonly hasNoShows = computed(() => this.upcomingShows().length == 0);

  /** Spectacle dont la modale de détail est affichée, `undefined` si aucune. */
  protected readonly selectedShow = signal<Show | undefined>(undefined);

  private readonly details = viewChild(ShowDetails);

  private readonly document = inject(DOCUMENT);

  /** Élément focalisé à l'ouverture (le bouton de la carte d'origine), refocalisé à la fermeture. */
  private returnFocusTo: HTMLElement | undefined;

  /**
   * Valeur de `body.style.overflow` avant le blocage du défilement, `undefined` hors modale.
   * Style inline : l'encapsulation des styles de `Home` ne peut pas cibler `body`.
   */
  private bodyOverflowBeforeLock: string | undefined;

  constructor() {
    // Ouvre la modale dès que son instance est rendue par le bloc `@if (selectedShow())`.
    effect(() => this.details()?.open());

    // Ne laisse pas la page bloquée si `Home` est détruit modale ouverte.
    inject(DestroyRef).onDestroy(() => this.unlockScroll());
  }

  protected onShowSelected(show: Show): void {
    const active = this.document.activeElement;
    this.returnFocusTo = active instanceof HTMLElement ? active : undefined;
    this.selectedShow.set(show);
    this.lockScroll();
  }

  protected onDetailsClosed(): void {
    this.selectedShow.set(undefined);
    this.unlockScroll();
    this.returnFocusTo?.focus();
    this.returnFocusTo = undefined;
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
