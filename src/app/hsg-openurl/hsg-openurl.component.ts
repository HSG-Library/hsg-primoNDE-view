import { CommonModule } from '@angular/common';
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

@Component({
  selector: 'custom-hsg-openurl',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './hsg-openurl.component.html',
  styleUrl: './hsg-openurl.component.scss'
})
export class HsgOpenurlComponent {
  private store = inject(Store);

  openurl$: Observable<boolean> = this.store.select(selectRouterState).pipe(
    map(routerState => routerState === 'openurl')
  );

  noAvailability$: Observable<boolean> = this.store.select(selectAvailability).pipe(
    map(availability => availability?.includes('no_inventory') ?? false)
  );

  showText$: Observable<boolean> = combineLatest([this.openurl$, this.noAvailability$]).pipe(
    map(([openurl, noAvailability]) => openurl && noAvailability)
  );


}


