import { Component, Input } from '@angular/core';

@Component({
  selector: 'custom-slsp-cancel-request-button',
  standalone: true,
  imports: [],
  templateUrl: './slsp-cancel-request-button.component.html',
  styleUrl: './slsp-cancel-request-button.component.scss'
})
export class SlspCancelRequestButtonComponent {

  private lastCheckedStatus: string | undefined;
  private lastCheckedType: string | undefined;
  private lastCheckedStatusCode: string | undefined;

  @Input() hostComponent!: any;

  ngDoCheck() {
    //console.log('HOST COMPONENT in CancelRequestButtonComponent:', this.hostComponent);
    //console.log('host component type', this.hostComponent.result.type);
    //console.log('host component Status', this.hostComponent.result.status);

    const status = (this.hostComponent.result.status || '').toLowerCase().trim();
    const type = (this.hostComponent.result.type || '').toLowerCase().trim();
    const statusCode = (this.hostComponent.result.statusCode || '').toLowerCase().trim();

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
}
