import { Injectable, Signal } from '@angular/core';
import { createFeatureSelector, createSelector, Store } from '@ngrx/store';
import { Params, Data } from '@angular/router';
import { Observable, map } from 'rxjs';
import { PnxDoc, StoreDeliveryEntity } from '../models/hsg.models';

interface Router {
  state: RouterRootState;
  navigationId: number;
}

interface RouterRootState {
  url: string;
  root: RouterNode;
}

interface RouterNode {
  url: { path: string; parameters: Params }[];
  params: Params;
  queryParams: Params;
  fragment: string | null;
  data: Data;
  outlet: string;
  title?: string;
  routeConfig: { path?: string | null } | null;
  firstChild?: RouterNode;
  children: RouterNode[];
}

interface RouterState {
  isFirstNavigation: boolean;
  routerState: string;
}

type DeliveryObject = Record<string, StoreDeliveryEntity>;
type DeliveryEntities = { entities: DeliveryObject };
type FullDisplayState = { selectedRecordId: string };
type SearchState = { entities: Record<string, PnxDoc> };
type UserState = { decodedJwt?: { onCampus?: string } };

const selectRouterFeature = createFeatureSelector<Router>('router');
const selectRouterStateFeature =
  createFeatureSelector<RouterState>('routerState');
const selectDeliveryFeature =
  createFeatureSelector<DeliveryEntities>('Delivery');
const selectFullDisplayFeature =
  createFeatureSelector<FullDisplayState>('full-display');
const selectSearchFeature = createFeatureSelector<SearchState>('Search');
const selectUserFeature = createFeatureSelector<UserState>('user');

const selectDeliveryEntities = createSelector(
  selectDeliveryFeature,
  (state) => state.entities,
);

const selectRouterState = createSelector(
  selectRouterStateFeature,
  (state) => state.routerState,
);

const selectFullDisplayRecordId = createSelector(
  selectFullDisplayFeature,
  // the full-display feature is not in the store on every page
  (state) => state?.selectedRecordId,
);

const selectFullDisplayDeliveryEntity = createSelector(
  selectFullDisplayRecordId,
  selectDeliveryEntities,
  (recordId, deliveryEntities) => deliveryEntities[recordId],
);

const selectFullDisplayRecord = createSelector(
  selectFullDisplayRecordId,
  selectSearchFeature,
  (recordId, search) => search?.entities?.[recordId] ?? null,
);

const selectIsOnCampus = createSelector(
  selectUserFeature,
  (state) => state?.decodedJwt?.onCampus === 'true',
);

const selectIsbn = createSelector(
  selectRouterFeature,
  (state) =>
    (state?.state?.root?.queryParams['rft.isbn'] ||
      state?.state?.root?.queryParams['isbn']) ??
    null,
);
const selectIssn = createSelector(
  selectRouterFeature,
  (state) =>
    (state?.state?.root?.queryParams['rft.issn'] ||
      state?.state?.root?.queryParams['issn']) ??
    null,
);

const selectAvailability = createSelector(
  selectFullDisplayDeliveryEntity,
  (deliveryEntity) => deliveryEntity?.['delivery']?.availability ?? null,
);

const selectFullDisplayHoldingLibraryCodes = createSelector(
  selectFullDisplayDeliveryEntity,
  (deliveryEntity) =>
    deliveryEntity?.delivery?.holding
      ?.map((holding) => holding.libraryCode)
      .filter((libraryCode): libraryCode is string => !!libraryCode) ?? [],
);

const selectFullDisplayStackMapUrl = createSelector(
  selectFullDisplayDeliveryEntity,
  (deliveryEntity) =>
    deliveryEntity?.delivery?.bestlocation?.stackMapUrl ?? null,
);

@Injectable({
  providedIn: 'root',
})
export class HsgStoreService {
  public readonly containsIsbn$: Observable<boolean>;
  public readonly containsIssn$: Observable<boolean>;
  public readonly availability$: Observable<string[] | null>;
  public readonly fullDisplayRecord: Signal<PnxDoc | null>;
  public readonly isOnCampus: Signal<boolean>;
  public readonly fullDisplayHoldingLibraryCodes: Signal<string[]>;
  public readonly stackMapUrl: Signal<string | null>;

  constructor(private store: Store) {
    this.containsIsbn$ = this.store
      .select(selectIsbn)
      .pipe(map((isbn) => !!isbn));
    this.containsIssn$ = this.store
      .select(selectIssn)
      .pipe(map((issn) => !!issn));
    this.availability$ = this.store.select(selectAvailability);
    this.fullDisplayRecord = this.store.selectSignal(selectFullDisplayRecord);
    this.isOnCampus = this.store.selectSignal(selectIsOnCampus);
    this.fullDisplayHoldingLibraryCodes = this.store.selectSignal(
      selectFullDisplayHoldingLibraryCodes,
    );
    this.stackMapUrl = this.store.selectSignal(selectFullDisplayStackMapUrl);
  }

  public checkRouterState$(routerStateValue: string): Observable<boolean> {
    return this.store
      .select(selectRouterState)
      .pipe(map((routerState) => routerState === routerStateValue));
  }
}
