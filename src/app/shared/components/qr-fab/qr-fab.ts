import { Component, computed, HostListener, inject, input, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { QrCode } from '../qr-code/qr-code';

@Component({
  selector: 'app-qr-fab',
  templateUrl: './qr-fab.html',
  styleUrl: './qr-fab.css',
  imports: [QrCode],
})
export class QrFab {
  private readonly document = inject(DOCUMENT);

  /**
   * Optional custom URL to encode in the QR code.
   * If omitted, defaults to the current page origin or full href.
   */
  readonly url = input<string | null>(null);

  /**
   * Accessible label for the FAB button.
   */
  readonly fabLabel = input<string>('Afficher le QR code du site');

  protected readonly isOpen = signal(false);
  protected readonly copied = signal(false);

  private copyTimeoutId: ReturnType<typeof setTimeout> | null = null;

  protected readonly effectiveUrl = computed(() => {
    const custom = this.url();
    if (custom) return custom;

    const win = this.document.defaultView;
    if (win?.location?.href) {
      return win.location.href;
    }
    return 'https://kaos-impro.fr';
  });

  openModal(): void {
    this.isOpen.set(true);
  }

  closeModal(): void {
    this.isOpen.set(false);
    this.copied.set(false);
    if (this.copyTimeoutId) {
      clearTimeout(this.copyTimeoutId);
      this.copyTimeoutId = null;
    }
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeModal();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.isOpen()) {
      this.closeModal();
    }
  }

  async copyUrl(): Promise<void> {
    const urlToCopy = this.effectiveUrl();
    try {
      const win = this.document.defaultView;
      if (win?.navigator?.clipboard?.writeText) {
        await win.navigator.clipboard.writeText(urlToCopy);
      } else {
        // Fallback for environments where clipboard API isn't directly exposed
        const textArea = this.document.createElement('textarea');
        textArea.value = urlToCopy;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        this.document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        this.document.execCommand('copy');
        this.document.body.removeChild(textArea);
      }

      this.copied.set(true);

      if (this.copyTimeoutId) {
        clearTimeout(this.copyTimeoutId);
      }
      this.copyTimeoutId = setTimeout(() => {
        this.copied.set(false);
        this.copyTimeoutId = null;
      }, 2500);
    } catch {
      // Ignore copy error gracefully
    }
  }
}
