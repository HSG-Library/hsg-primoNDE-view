// Changes the request button text ( loan -> reserve ) based on the availability of the resource in all members' pods.
// alma: 991173082007205501
// cdi: cdi_globaltitleindex_catalog_567588779

import { Component, DestroyRef, inject } from '@angular/core';
import { createFeatureSelector, createSelector, Store } from '@ngrx/store';
import { TranslateService } from '@ngx-translate/core';
import { catchError, filter, of, switchMap, take, tap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

type NgrsRecordDataState = {
  entities: Record<string, Record<string, any>>;
};
type FullDisplayState = {
  selectedRecordId: string;
};

const selectNgrsRecordData = createFeatureSelector<NgrsRecordDataState>('ngrs-record-data');
const selectFullDisplay = createFeatureSelector<FullDisplayState>('full-display');
const selectNgrsRecord = createSelector(
  selectNgrsRecordData,
  selectFullDisplay,
  (recordData, fullDisplay) => {
    const recordId = fullDisplay?.selectedRecordId?.replace(/^alma/, '').replace(/^cdi_/, '');
    return recordId
      ? Object.entries(recordData?.entities ?? {}).find(([key]) => key.endsWith(`_${recordId}`))?.[1]
      : undefined;
  }
);
const selectUnavailableInAllMembersPod = createSelector(
  selectNgrsRecord,
  record => record?.['rapidoOfferWrapper']?.['bestPhysicalPolicy']?.['unavailableResource'] === true &&
    record?.['rapidoOfferWrapper']?.['bestPhysicalPolicy']?.['unavailableInAllMembersPod'] === true
);


@Component({
  selector: 'custom-slsp-rapido-label-reservation',
  standalone: true,
  imports: [],
  templateUrl: './slsp-rapido-label-reservation.component.html',
  styleUrls: ['./slsp-rapido-label-reservation.component.scss']
})
export class SlspRapidoLabelReservationComponent {
  private readonly store = inject(Store);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);


  ngAfterViewInit(): void {
    this.store.select(selectUnavailableInAllMembersPod).pipe(
      catchError((err: unknown) => {
        console.error('**SLSP** : SlspRapidoLabelReservationComponent.ngAfterViewInit');
        console.error(err);
        return of(false);
      }),
      filter(value => value),
      take(1),
      switchMap(() => this.translate.stream('slsp.getit.reservationText')),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(reservationText => this.updateButtonText(reservationText));
  }


  private updateButtonText(reservationText: string): void {
    const offerDrawer = document.querySelector('nde-ngrs-offer-drawer');
    if (!offerDrawer) {
      return;
    }

    const button = offerDrawer.querySelector(
      "button[data-qa*='rapido.tiles.physicalWithTermsTile']"
    ) as HTMLButtonElement;
    if (!button) {
      return;
    }

    button.setAttribute('aria-label', reservationText);
    const label = button.querySelector('span.mdc-button__label') as HTMLElement;
    if (!label) {
      return;
    }

    label.textContent = reservationText;
  }
}
