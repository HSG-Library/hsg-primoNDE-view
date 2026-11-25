import { Component, DestroyRef, Input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'custom-slsp-cancel-request-button',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './slsp-cancel-request-button.component.html',
  styleUrl: './slsp-cancel-request-button.component.scss'
})
export class SlspCancelRequestButtonComponent {

  private lastCheckedStatus: string | undefined;
  private lastCheckedType: string | undefined;
  private lastCheckedStatusCode: string | undefined;
  private showMoreLabel = '';
  private showLessLabel = '';

  @Input() hostComponent!: any;

  constructor(
    private translate: TranslateService,
    private destroyRef: DestroyRef
  ) {
    this.translate.stream('nui.getit_full.multiple_showmore')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((translated: string) => {
      this.showMoreLabel = translated;
      this.updateShowMoreButtonLabels();
    });
    this.translate.stream('nui.getit_full.multiple_showless')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((translated: string) => {
      this.showLessLabel = translated;
      this.updateShowMoreButtonLabels();
    });
  }

  ngDoCheck() {
    //console.log('HOST COMPONENT in CancelRequestButtonComponent:', this.hostComponent);
    //console.log('host component type', this.hostComponent.result.type);
    //console.log('host component Status', this.hostComponent.result.status);

    const status = (this.hostComponent.result.status || '').toLowerCase().trim();
    const type = (this.hostComponent.result.type || '').toLowerCase().trim();
    const statusCode = (this.hostComponent.result.statusCode || '').toLowerCase().trim();


    this.updateShowMoreButtonLabels();
    this.reorderRequestButtons();

    // Nur prüfen, wenn sich Status, Typ oder StatusCode geändert haben
    if (status === this.lastCheckedStatus && type === this.lastCheckedType && statusCode === this.lastCheckedStatusCode) {
      return;
    }
    this.lastCheckedStatus = status;
    this.lastCheckedType = type;
    this.lastCheckedStatusCode = statusCode;

    const nonCancelableStatusesHolds = [
      'in transit',
      'in process',
      'on hold shelf',
      'transfer',
      'in bearbeitung',
      'bereitgestellt',
      'en cours de transfert',
      'en cours',
      'sur le rayon des réservations',
      'in transito',
      'in processo',
      'scaffale prenotazioni'
    ];
    const nonCancelableStatusesPhotocopies = [
      'in transit',
      'in process',
      'transfer',
      'in bearbeitung',
      'en cours de transfert',
      'en cours',
      'in transito',
      'in processo'
    ];

    const nonCancelableStatusCodesIll = [
      'DELIVERED',
      'LOST_COMMUNICATED',
      'RECALLED_BOR',
      'RECEIVED_DIGITALLY',
      'RECEIVED_NOT_FOR_LOAN',
      'RECEIVED_PHYSICALLY',
      'RENEWED',
      'RENEW_NOT_ACCEPTED',
      'RENEW_REQUESTED',
      'REQUEST_COMPLETED',
      'SHIPPED_DIGITALLY',
      'SHIPPED_PHYSICALLY',
    ];

    if (
      type === 'holds' &&
      nonCancelableStatusesHolds.some(s => status.startsWith(s))
    ) {
      this.hostComponent.result.isCancelable = false;
    }
    if (
      type === 'photocopies' &&
      nonCancelableStatusesPhotocopies.some(s => status.startsWith(s))
    ) {
      this.hostComponent.result.isCancelable = false;
    }
    if (type === 'ill' &&
      nonCancelableStatusCodesIll.some(code => statusCode === code.toLowerCase())
    ) {
      this.hostComponent.result.isCancelable = false;
    }
  }

  private updateShowMoreButtonLabels(): void {
    if (this.showMoreLabel) {
      document.querySelectorAll<HTMLButtonElement>(
        'button[data-qa="request-expand-collapse-item-btn"][aria-expanded="false"]'
      ).forEach(button => this.insertLabelBeforeButton(button, this.showMoreLabel));
    }

    if (this.showLessLabel) {
      document.querySelectorAll<HTMLButtonElement>(
        'button[data-qa="request-expand-collapse-item-btn"][aria-expanded="true"]'
      ).forEach(button => this.insertLabelBeforeButton(button, this.showLessLabel));
    }
  }

  private insertLabelBeforeButton(button: HTMLButtonElement | null, text: string): void {
    if (!button) {
      return;
    }

    const existingLabel = button.querySelector<HTMLSpanElement>('span.mdc-button__label');
    if (existingLabel) {
      existingLabel.textContent = text;
    } else {
      const label = document.createElement('span');
      label.classList.add('mdc-button__label');
      label.textContent = text;
      const icon = button.querySelector('mat-icon');
      button.insertBefore(label, icon);
    }

    button.className = 'slsp-collapse-expand-button mdc-button mat-mdc-button mat-primary mat-mdc-button-base ng-star-inserted';
  }

  private reorderRequestButtons(): void {
    document
      .querySelectorAll<HTMLButtonElement>(
        'button[data-qa="request-item-cancel-btn"]'
      )
      .forEach(cancelButton => {
        const row = cancelButton.closest<HTMLElement>(
          '.flex-row.flex-layout-space-between.width-100'
        );
        const expandWrapper = row?.querySelector<HTMLElement>(
          ':scope > .margin-start-auto'
        );

        if (row && expandWrapper && expandWrapper.nextElementSibling !== cancelButton) {
          row.insertBefore(expandWrapper, cancelButton);
        }
      });
  }
}
