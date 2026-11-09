// Replacing the "Get It" loan button text based on availability status of location.
// If status is not "available" or "check_holdings", the button text should be changed to the "Reserve".
// This component observes the request button within the nde-location-items-requests container
// and updates its text to the reservation text when the availability status is not "available" or "check_holdings".  
// It uses a MutationObserver to detect when the request button is added to the DOM.
// This ensures that the reservation text is displayed correctly even if the request button is added dynamically after the component has initialized. 

// slsp.getit.reservationText Reserve Reservieren Réservation Riserva
// 991101004439705501 KUB
// 991173082007205501 RZS

import { AfterViewInit, Component, DestroyRef, inject, ElementRef, Input, OnDestroy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { EMPTY, catchError } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'custom-slsp-getit-holding-reservation',
  standalone: true,
  templateUrl: './slsp-getit-holding-reservation.component.html',
  styleUrls: ['./slsp-getit-holding-reservation.component.scss']
})
export class SlspGetitHoldingReservationComponent implements AfterViewInit, OnDestroy {
  @Input() hostComponent: any = {};
  private readonly translate = inject(TranslateService);
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private mutationObserver?: MutationObserver;


  ngAfterViewInit(): void {
    let availabilityStatus: string | undefined;
    try {
      // location is a signal on hostComponent
      availabilityStatus = this.hostComponent?.location?.()?.availabilityStatus;
    } catch (err: unknown) {
      console.error('**SLSP** : SlspGetitHoldingReservationComponent.ngAfterViewInit - failed to read hostComponent.location()');
      console.error(err);
      return;
    }
    if (!availabilityStatus || availabilityStatus === 'available' || availabilityStatus === 'check_holdings') {
      return;
    }

    this.translate.stream('slsp.getit.reservationText').pipe(
      catchError((err: unknown) => {
        console.error('**SLSP** : SlspGetitHoldingReservationComponent.ngAfterViewInit - translate stream error');
        console.error(err);
        return EMPTY;
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(reservationText => this.observeRequestButton(reservationText));
  }

  ngOnDestroy(): void {
    this.disconnectMutationObserver();
  }


  // Observe the request button within nde-location-items-requests.
  private observeRequestButton(reservationText: string): void {
    const requests = this.elementRef.nativeElement.closest('nde-location-items-requests');
    if (!requests) {
      return;
    }
    const buttonSelector = "button[data-qa='alma-request-button-AlmaRequest']";
    const existingButton = requests.querySelector(buttonSelector) as HTMLButtonElement;
    if (existingButton) {
      this.setButtonText(existingButton, reservationText);
      return;
    }

    this.disconnectMutationObserver();
    this.mutationObserver = new MutationObserver(() => {
      const button = requests.querySelector(buttonSelector) as HTMLButtonElement;
      if (!button) {
        return;
      }
      // Now that the request button is present, set its text.
      this.setButtonText(button, reservationText);
      this.disconnectMutationObserver();
    });
    this.mutationObserver.observe(requests, {
      childList: true,
      subtree: true
    });
  }

  private disconnectMutationObserver(): void {
    this.mutationObserver?.disconnect();
    this.mutationObserver = undefined;
  }

  private setButtonText(button: HTMLButtonElement, reservationText: string): void {
    let label = button.querySelector('.getit-service-button b') as HTMLElement;
    if(!label)  {
      label = button.querySelector('.getit-service-button') as HTMLElement;
    }
    if (label) {
      label.textContent = reservationText;
    }
  }
}
