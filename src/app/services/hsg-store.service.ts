import { Injectable } from '@angular/core';
import { createFeatureSelector, createSelector, Store } from '@ngrx/store';
import { Params, Data } from '@angular/router';
import { Observable, map} from 'rxjs';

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


type DeliveryEntity = Record<string, any>;
type DeliveryObject = Record<string, DeliveryEntity>;
type DeliveryEntities = {entities: DeliveryObject}
type FullDisplayState = {selectedRecordId:string};

const selectRouterFeature = createFeatureSelector<Router>('router');
const selectRouterStateFeature = createFeatureSelector<RouterState>('routerState');
const selectDeliveryFeature = createFeatureSelector<DeliveryEntities>('Delivery');
const selectFullDisplayFeature = createFeatureSelector<FullDisplayState>('full-display');

const selectDeliveryEntities = createSelector(selectDeliveryFeature, state => state.entities);

const selectRouterState = createSelector(selectRouterStateFeature, state => state.routerState);

const selectFullDisplayRecordId = createSelector(selectFullDisplayFeature, state => state.selectedRecordId);

const selectFullDisplayDeliveryEntity = createSelector(selectFullDisplayRecordId, selectDeliveryEntities, (recordId, deliveryEntities) => deliveryEntities[recordId]);

const selectIsbn = createSelector(selectRouterFeature, state => (state?.state?.root?.queryParams['rft.isbn'] || state?.state?.root?.queryParams['isbn']) ?? null);
const selectIssn = createSelector(selectRouterFeature, state => (state?.state?.root?.queryParams['rft.issn'] || state?.state?.root?.queryParams['issn']) ?? null);

const selectAvailability = createSelector(
  selectFullDisplayDeliveryEntity,
  deliveryEntity => deliveryEntity?.['delivery']?.availability ?? null
);

@Injectable({
  providedIn: 'root'
})
export class HsgStoreService {
    readonly containsIsbn$: Observable<boolean>;
    readonly containsIssn$: Observable<boolean>;
    readonly availability$: Observable<string[] | null>;

  constructor(
    private store: Store
  ) { 
        this.containsIsbn$ = this.store.select(selectIsbn).pipe(
            map(isbn => !!isbn)
        );          
        this.containsIssn$ = this.store.select(selectIssn).pipe(
            map(issn => !!issn)
        );
        this.availability$ = this.store.select(selectAvailability);

  }

  checkRouterState$(routerStateValue: string): Observable<boolean> {
    return this.store.select(selectRouterState).pipe(
      map(routerState => routerState === routerStateValue)
    );
  }


}
