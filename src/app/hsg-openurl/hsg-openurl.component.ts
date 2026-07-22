import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Component, inject } from '@angular/core';
import { createFeatureSelector, createSelector, Store } from '@ngrx/store';
import { map } from 'rxjs/operators';
import { combineLatest, Observable } from 'rxjs';

const selectRouterStateFeature = createFeatureSelector<any>('routerState');
const selectRouterState = createSelector(selectRouterStateFeature, state => state?.routerState ?? null);

const selectDeliveryFeature = createFeatureSelector<any>('Delivery');
const selectFullDisplayFeature = createFeatureSelector<any>('full-display');

const selectDeliveryEntities = createSelector(selectDeliveryFeature, state => state?.entities ?? null);
const selectFullDisplayRecordId = createSelector(selectFullDisplayFeature, state => state?.selectedRecordId ?? null);
const selectFullDisplayDeliveryEntity = createSelector(selectFullDisplayRecordId, selectDeliveryEntities, (recordId, deliveryEntities) => deliveryEntities[recordId]);

const selectAvailability = createSelector(
  selectFullDisplayDeliveryEntity,
  deliveryEntity => deliveryEntity?.delivery?.availability ?? null
);

const selectRouterFeature = createFeatureSelector<any>('router');
const selectRouterQueryParams = createSelector(selectRouterFeature, state => state?.state?.root?.queryParams ?? null);

@Component({
  selector: 'custom-hsg-openurl',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './hsg-openurl.component.html',
  styleUrl: './hsg-openurl.component.scss'
})
export class HsgOpenurlComponent {
  private store = inject(Store);
  private readonly paramKeysBook = ['isbn', 'rft.isbn'];
  private readonly paramKeysJournal = ['issn', 'rft.issn'];

  private getNonEmptyParamValue(queryParams: Record<string, unknown> | null, keysToCheck: string[]): string | null {
    const params = queryParams ?? {};
    const matchingKey = keysToCheck.find(key => {
      const value = params[key];
      return typeof value === 'string' && value.trim().length > 0;
    });

    if (!matchingKey) {
      return null;
    }

    return params[matchingKey] as string;
  }

  private readonly openurl$: Observable<boolean> = this.store.select(selectRouterState).pipe(
    map(routerState => routerState === 'openurl')
  );

  noAvailability$: Observable<boolean> = this.store.select(selectAvailability).pipe(
    map(availability => availability?.includes('no_inventory') ?? false)
  );

  readonly showText$: Observable<boolean> = combineLatest([this.openurl$, this.noAvailability$]).pipe(
    map(([openurl, noAvailability]) => openurl && noAvailability)
  );

  private readonly isbn$: Observable<string | null> = this.store.select(selectRouterQueryParams).pipe(
    map((queryParams: Record<string, unknown> | null) => this.getNonEmptyParamValue(queryParams, this.paramKeysBook))
  );

  readonly issn$: Observable<string | null> = this.store.select(selectRouterQueryParams).pipe(
    map((queryParams: Record<string, unknown> | null) => this.getNonEmptyParamValue(queryParams, this.paramKeysJournal))
  );

  readonly isBookOrUnknown$: Observable<boolean> = combineLatest([this.isbn$, this.issn$]).pipe(
    map(([isbn, issn]) => !!isbn || (!isbn && !issn))
  );

  readonly isJournalOrUnknown$: Observable<boolean> = combineLatest([this.isbn$, this.issn$]).pipe(
    map(([isbn, issn]) => !!issn || (!isbn && !issn))
  );


}


