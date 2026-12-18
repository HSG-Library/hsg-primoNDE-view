import { Component, Input } from '@angular/core';

@Component({
  selector: 'custom-slsp-hide-purchase-request',
  standalone: true,
  imports: [],
  templateUrl: './slsp-hide-purchase-request.component.html',
  styleUrl: './slsp-hide-purchase-request.component.scss'
})
export class SlspHidePurchaseRequestComponent {
  @Input() hostComponent!: any;

  private titleElement?: HTMLElement;
  private lastSingleRequestState?: boolean;

  ngDoCheck() {
    if (!this.titleElement?.isConnected) {
      this.titleElement = document.querySelector<HTMLElement>(
        'nde-requests mat-panel-title.mat-expansion-panel-header-title.mat-title-request'
      ) ?? undefined;
      this.lastSingleRequestState = undefined;
    }

    const requestsToShow = this.hostComponent?.requestsToShow?.();
    const isSingleAlmaPurchaseRequest =
      Array.isArray(requestsToShow) &&
      requestsToShow.length === 1 &&
      requestsToShow[0]?.type === 'AlmaPurchaseRequest';

    if (this.titleElement && this.lastSingleRequestState !== isSingleAlmaPurchaseRequest) {
      this.titleElement.classList.toggle(
        'slsp-hide-purchase-request-for-single-views',
        isSingleAlmaPurchaseRequest
      );
      this.lastSingleRequestState = isSingleAlmaPurchaseRequest;
    }
  }
}