// In the online section, an offcampus warning is rendered
//
// 1. if user is offCampus
// 2. the resource does not have an OA flag (pnx.addata.['openaccess'].[0] === 'true' or pnx.addata.['oa'].[0] === 'free_for_read')
// 3. the delivery informations are as follows:
// - If the resource has a “Remote Search Resource” category, it is usually from an external data source, so the warning is not displayed.
//   However, there are cases where a CDI resource has this category (and not Alma-E), e.g. some resources from Scopus. 
//   That is why the “Remote Search Resource” category is checked together with if it is a CDI resource. 
//   If the category is set and it is not a CDI resource -> no warning (external data source).
// - There are cases where there is no OA flag, but the packageName contains “Open Access” or something similar.
//   This is not taken into account because it is still evolving and does not provide a truly reliable basis.
// - all electronic services have a publicNote === “Online access via the World Wide Web” -> no warning
// - from library stack -> no warning
// - If the category “Remote Search Resource” is set and it is a CDI resource -> warning.
// - If the category “Alma-E” is set -> warning.
//
// The text of the warning is read from the code tables: slsp.offCampusWarning.default.
// If a specific message is to appear in a view, there must be an entry in the code tables: slsp.offCampusWarning.<vid>, 
// e.g., slsp.offCampusWarning.41SLSP_ETH:ETH_NDE
//
// If an IZ has not defined any IP ranges, onCampus always returns “false”. 
// In this case as well, a check is performed for OA and delivery.
// In this case, the IZ can formulate a more generic message or NOT_DEFINED.
// The same is true in the UNION view.

import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, ViewEncapsulation } from '@angular/core';
import { catchError, combineLatest, map, Observable, of, switchMap } from 'rxjs';
import { TranslateService } from "@ngx-translate/core";
import { createFeatureSelector, createSelector, Store } from '@ngrx/store';
import { SlspUtilsService } from '../services/slsp-utils.service';

// types and selectors for jwt and onCampus
type EncodedJwt = string;
type DecodedJwt = {
  language: string;
  onCampus: string;
  user: string;
  userGroup: string;
  displayName: string;
  userName: string;
  userIp: string;
  institution: string;
  authenticationProfile: string;
}
type UserState = {
  jwt: EncodedJwt,
  isLoggedIn: boolean,
  decodedJwt: DecodedJwt
}
const selectUserState = createFeatureSelector<UserState>('user');
const selectOnCampus = createSelector(selectUserState, state => state?.decodedJwt?.onCampus);

// types and selectors for delivery and record
type DeliveryEntity = Record<string, any>;
type DeliveryObject = Record<string, DeliveryEntity>;
type DeliveryEntities = {entities: DeliveryObject}
type FullDisplayState = {selectedRecordId:string};
type SearchState = {searchParams: any, ids: string[], entities: Record<string, any>}

const selectSearchState = createFeatureSelector<SearchState>('Search');
const selectDeliveryState = createFeatureSelector<DeliveryEntities>('Delivery');
const selectFullDisplayState = createFeatureSelector<FullDisplayState>('full-display');
const selectFullDisplayRecordId = createSelector(selectFullDisplayState, state => state.selectedRecordId);
const selectDeliveryEntities = createSelector(selectDeliveryState, state => state.entities);
const selectSearchEntities = createSelector(selectSearchState, state => state.entities);
const selectFullDisplayDeliveryEntities = createSelector(selectFullDisplayRecordId, selectDeliveryEntities, (recordId, deliveryEntities) => deliveryEntities[recordId]);
const selectFullDisplayRecord = createSelector(selectFullDisplayRecordId, selectSearchEntities, (recordId, searchEntities): any => searchEntities[recordId]);

// selector for viewConfig to get vid
const selectViewConfigState = createFeatureSelector<any>('viewConfig');
const selectConfig = createSelector(selectViewConfigState,(state) => state.config);

@Component({
  selector: 'custom-slsp-offcampus-warning',
  templateUrl: './slsp-offcampus-warning.component.html',
  styleUrls: ['./slsp-offcampus-warning.component.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,     
  imports: [
    AsyncPipe,
  ]     
})
export class SlspOffcampusWarningComponent {
  
  private store: Store = inject(Store);
  private translate = inject(TranslateService);
  private slspUtilsService = inject(SlspUtilsService);

  readonly vid$: Observable<string> = this.store.select(selectConfig).pipe(map(config => config?.vid ?? ''));
  readonly fullDisplayRecord$: Observable<any> = this.store.select(selectFullDisplayRecord);
  readonly fullDisplayDeliveryEntity$: Observable<any> = this.store.select(selectFullDisplayDeliveryEntities);

  readonly isOnCampus$: Observable<boolean> = this.store.select(selectOnCampus).pipe(
      map(v => v === 'true')
  );

  // show an offcampus warning? emits the link text or null
  readonly warning$: Observable<string | null> = combineLatest([this.isOnCampus$, this.vid$]).pipe(
    switchMap(([onCampus, vid]) => {
      // onCampus -> no warning
      if (onCampus) {
        return of(null);
      }
      // offCampus -> check open access
      return this.fullDisplayRecord$.pipe(
        switchMap(record => {
          if (record?.pnx?.addata?.['openaccess']?.[0] === 'true' || record?.pnx?.addata?.['oa']?.[0] === 'free_for_read') {
            // open access -> no warning
            return of(null);
          }
          // no open access -> check delivery category
          return this.fullDisplayDeliveryEntity$.pipe(
            switchMap(deliveryEntity => {
              // calculate if a warning should be shown based on delivery category and other criteria
              const show = this.isWarningBasedOnDelivery(deliveryEntity);
              // if warning should be shown, get the warning text from the code tables (slsp.offCampusWarning.<vid> or slsp.offCampusWarning.default)
              return show ? this.getWarningText(vid) : of(null);
            })
          );
        })
      );
    }),
    catchError(err => {
      console.error('**SLSP** : SlspOffcampusWarningComponent');
      console.error(err);
      return of(null);
    })
  );

  private isWarningBasedOnDelivery(deliveryEntity: unknown): boolean {
    const category = (deliveryEntity as { delivery?: { deliveryCategory?: string } })?.delivery?.deliveryCategory ?? '';
    const services = (deliveryEntity as { delivery?: { electronicServices?: unknown[] } })?.delivery?.electronicServices;
    const firstIlsApiId = Array.isArray(services)
      ? (services[0] as { ilsApiId?: string })?.ilsApiId ?? ''
      : '';

    // external datasource and not in CDI -> no warning
    if (!firstIlsApiId.includes('cdi_') && category.includes('Remote Search Resource')) {
      return false;
    }

    // all electronic services have a packageName that includes "Open Access" -> no warning
    /*const hasOAPackage = Array.isArray(services)
      ? services.every(service => (service as { packageName?: string })?.packageName?.includes('Open Access'))
      : false;
    if (hasOAPackage) {
      return false;
    }*/

    // all electronic services have a publicNote === “Online access via the World Wide Web” -> no warning
    const hasPublicNote = Array.isArray(services)
      ? services.every(service => (service as { publicNote?: string })?.publicNote === 'Onlinezugriff via World Wide Web')
      : false;
    if (hasPublicNote) {
      return false;
    }

    // from library stack -> no warning
    const recordId = (deliveryEntity as { recordId?: string })?.recordId ?? '';
    if (recordId.includes('cdi_librarystack')) {
      return false;
    }

    // Alma-E: external licensed electronic resources
    // Remote Search Resource in CDI, eg. Scopus: CDI knows ist, but some data are remotely loaded
    return category.includes('Alma-E') || category.includes('Remote Search Resource');
  }

  private getWarningText(vid: string): Observable<string | null> {    
    // first check if there is a specific message for the view (slsp.offCampusWarning.<vid>), if not, use the default message (slsp.offCampusWarning.default)
    return this.translate.stream(`slsp.offCampusWarning.${vid}`).pipe(
      switchMap(translationVid => {
        if (translationVid !== `slsp.offCampusWarning.${vid}`) {
          return of(this.slspUtilsService.sanitizeHtml(translationVid));  
        }
        return this.translate.stream('slsp.offCampusWarning.default').pipe(
          map(text => this.slspUtilsService.sanitizeHtml(text))
        );
      }),
      catchError((err) => {
        console.error('**SLSP** : SlspOffcampusWarningComponent.getWarningText');
        console.error(err);
        return of(null);
      }) 
    )
  }
  
}