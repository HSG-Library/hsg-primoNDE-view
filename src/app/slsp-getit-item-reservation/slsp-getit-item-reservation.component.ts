// Replacing the "Get It" loan button text of items based on hostComponent item status name by "Reserve".
// For items, the status is only visible via the language-dependent `statusName`;
// this is already sent to the front end via a request -> check against codetable row

// slsp.getit.reservationText Reserve Reservieren Réservation Riserva
// 991094325769705501 1holding - 1items
// 990065497860205503 1holding - 4items
// cdi_genios_wisojournals_2008060643_CT ETH Magazin Buchbinder

// debugLabels=true

import { Component, DestroyRef, inject, ElementRef, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable, catchError, defer, filter, map, of, switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'custom-slsp-getit-item-reservation',
  standalone: true,
  templateUrl: './slsp-getit-item-reservation.component.html',
  styleUrls: ['./slsp-getit-item-reservation.component.scss']
})
export class SlspGetitItemReservationComponent {
  @Input() hostComponent: any = {};
  private readonly translate = inject(TranslateService);
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);


  private isItemUnavailable(): Observable<boolean> {

    const itemStatusName = this.hostComponent?.item?.itemstatusname;
    if (!itemStatusName) {
      return of(false);
    }
    const fixedUnavailableStatuses = [
      'Buchbinder / Bookbinder',
      'En reliure',
      'Acquisition technical services',
      'Erwerbung - Bearbeitung'
    ];
    if (fixedUnavailableStatuses.some(status => itemStatusName.includes(status))) {
      return of(true);
    }
    const statusKeys = [
      'c.uresolver.getit2.item_list.status.LOAN.with_no_expected_date',
      'c.uresolver.getit2.item_list.status.OVERDUE.with_expected_date',
      'c.uresolver.getit2.item_list.status.LOAN.with_expected_date',
      'c.uresolver.getit2.item_list.status.HOLDSHELF.with_expected_date',
      'c.uresolver.getit2.item_list.status.HOLDSHELF.with_no_expected_date'
    ];

    return this.translate.get(statusKeys).pipe(
      map((translatedStatuses: Record<string, string>) =>
        Object.values(translatedStatuses).some(translatedStatus => {
          for (const placeholder of ['{{idx_0}}', '{0}']) {
            const statusParts = translatedStatus.split(placeholder);
            if (statusParts.length > 1) {
              const [prefix, suffix] = statusParts;
              return itemStatusName.startsWith(prefix) && itemStatusName.endsWith(suffix);
            }
          }
          return translatedStatus.includes(itemStatusName) || itemStatusName.includes(translatedStatus);
        })
      )
    );
  }

  ngAfterViewInit(): void {
    defer(() => this.isItemUnavailable()).pipe(
      filter(value => value),
      switchMap(() => this.translate.stream('slsp.getit.reservationText')),
      catchError((err: unknown) => {
        console.error('**SLSP** : SlspGetitItemReservationComponent.ngAfterViewInit');
        console.error(err);
        return of('');
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(reservationText => this.updateButtonText(reservationText));
  }

  private updateButtonText(reservationText: string): void {
    const locationItem = this.elementRef.nativeElement.closest('nde-location-item');
    if (!locationItem) {
      return;
    }
    const buttonLabel = locationItem.querySelector("[data-qa='AlmaItemRequest'] .getit-service-button") as HTMLSpanElement;
    if (!buttonLabel) {
      return;
    }
    buttonLabel.textContent = reservationText;
  }
}
