import { Component, computed, input } from '@angular/core';
import { QrCodeGenerator, QrErrorCorrectionLevel } from './qr-code-generator';

@Component({
  selector: 'app-qr-code',
  imports: [],
  template: `
    <svg
      [attr.viewBox]="viewBox()"
      [attr.width]="size()"
      [attr.height]="size()"
      class="qr-code-svg"
      role="img"
      [attr.aria-label]="alt()"
      xmlns="http://www.w3.org/2000/svg"
      shape-rendering="crispEdges"
    >
      <rect width="100%" height="100%" [attr.fill]="bgColor()" />
      <path [attr.d]="svgPath()" [attr.fill]="color()" />
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      justify-content: center;
      align-items: center;
    }

    .qr-code-svg {
      max-width: 100%;
      height: auto;
      border-radius: 0.5rem;
    }
  `,
})
export class QrCode {
  readonly value = input.required<string>();
  readonly size = input<number>(220);
  readonly color = input<string>('#1f1714');
  readonly bgColor = input<string>('#ffffff');
  readonly errorCorrectionLevel = input<QrErrorCorrectionLevel>('M');
  readonly alt = input<string>('QR Code');

  protected readonly matrix = computed(() => {
    return QrCodeGenerator.generateMatrix(this.value(), this.errorCorrectionLevel());
  });

  protected readonly viewBox = computed(() => {
    const margin = 2;
    const s = this.matrix().length + margin * 2;
    return `-${margin} -${margin} ${s} ${s}`;
  });

  protected readonly svgPath = computed(() => {
    return QrCodeGenerator.generateSvgPath(this.matrix()).path;
  });
}
