/*

https://jira.ethz.ch/browse/SLSP-2354
Creates a button for direct online access if
- no OOTB quick link is available (= no viewModel.onlineLinks in HostComponent).
- not Alma-D (99120192274305503)
- not Library Stack (cdi_librarystack_primary_159090)

The button is based on:
- deliveryEntity.delivery.electronicServices:  external data + link resolver (uresolver.do)
- record.pnx.links.linktorsrcadditional: additional direct link from CDI (https://knowledge.exlibrisgroup.com/Primo/Content_Corner/Central_Discovery_Index/Documentation_and_Training/Documentation_and_Training_(English)/CDI_-_The_Central_Discovery_Index/050CDI_and_Linking_to_Electronic_Full_Text)

Sometimes online button only appears in the full view (not result list).
Example: cdi_oup_oro_10_1093_acref_9780199674985_013_0355
Why?
The deliveryEntity.delivery.electronicServices field is not available in the result list, but in the full view.
Instead, the result list contains the following in the delivery object:
almaOpenurl:https://eu03.alma.exlibrisgroup.com/view/uresolver/41SLSP_ETH/openurl?ctx_enc=info ...
In full view, electronicServices is available, but not almaOpenurl.
Typical case for almaOpenurl:
Alma has a portfolio for the book, not for the chapter, so Primo cannot map directly to chapters.
Or missing: ISBN, ISSN, DOI.

Distinction between uresolver.do (online button also in result list) and uresolver:
If Primo already knows exactly which electronic portfolio matches during hit matching,
you get the following directly: /view/action/uresolver.do?operation=resolveService&package_service_id=12345
This typically happens when:
* the hit originates from Alma itself
* from the Alma Knowledge Base (Electronic Collection)
* the match is unambiguous via ISSN + coverage + volume

If Primo cannot determine a unique service, an OpenURL is generated instead: /view/uresolver/41SLSP_ETH/openurl?...
This is then evaluated by the resolver in Alma.
This typically occurs with:
* externally indexed articles (Crossref, Scopus, etc.)
* hits without a unique ISSN
* multiple possible services
* unclear coverage
* records without an Alma portfolio
The resolver then decides which services are suitable when the full view is called.
*/

import { Component,
  DestroyRef,
  ElementRef,
  inject,
  Input,
  ViewEncapsulation
} from '@angular/core';
import {
  Observable,
  BehaviorSubject,
  combineLatest,
  map,
  distinctUntilChanged,
  tap,
  of,
  switchMap,
  catchError
} from 'rxjs';
import { withLatestFrom } from 'rxjs/operators';

import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { TranslateModule } from '@ngx-translate/core';
import { SafeTranslatePipe } from '../pipes/safe-translate.pipe';
import { SHELL_ROUTER } from '../injection-tokens';
import { createFeatureSelector, createSelector, Store } from '@ngrx/store';

interface PnxDoc {
  pnx?: {
    links?: {
      linktorsrcadditional?: string[];
    };
    control?: {
      recordid?: string[];
    };
  };
}

interface StoreDeliveryEntity {
  delivery?: {
    deliveryCategory?: string[];
    electronicServices?: Array<{
      serviceUrl?: string;
    }>;
    link?: Array<{
      linkURL?: string;
    }>;
  };
}

interface HostComponentViewModel {
  onlineLinks?: unknown[];
}

interface HostComponent {
  viewModel$?: Observable<HostComponentViewModel | null>;
  searchResult?: {
    pnx?: {
      control?: {
        recordid?: string[];
      };
    };
  };
}

interface OnlineButtonVM {
  url: string;
  source: string;
}

interface ViewAddonEntry {
  url?: string;
  properties?: Record<string, unknown>;
}

type ViewAddon = Record<string, ViewAddonEntry>;

type DeliveryEntity = Record<string, any>;
type DeliveryObject = Record<string, DeliveryEntity>;
type DeliveryEntities = {entities: DeliveryObject}
type FullDisplayState = {selectedRecordId:string};
type SearchParams = {q:string, tab:string, scope:string};
type SearchState = {searchParams: SearchParams, ids: string[], entities: Record<string, PnxDoc>};
type ViewConfig = {config:{ndeAddons: ViewAddon | null}};

// select search entities
const selectSearchState = createFeatureSelector<SearchState>('Search');
const selectSearchEntities = createSelector(selectSearchState, state => state.entities);

// select recordid and fullview search entity
const selectFullDisplayState = createFeatureSelector<FullDisplayState>('full-display');
const selectFullDisplayRecordId = createSelector(selectFullDisplayState, state => state.selectedRecordId);
const selectFullDisplayRecord = createSelector(selectFullDisplayRecordId, selectSearchEntities, (recordId, searchEntities): PnxDoc => searchEntities[recordId]);
const selectListviewRecord = (recordId: string) =>
  createSelector(
    selectSearchEntities,
    entities => entities[recordId]
  );

//select addons
const selectViewConfig = createFeatureSelector<ViewConfig>('viewConfig');
const selectAddons = createSelector(selectViewConfig, state => state.config?.ndeAddons ?? null);

// select delivery entity
const selectDeliveryState = createFeatureSelector<DeliveryEntities>('Delivery');  
const selectDeliveryEntities = createSelector(selectDeliveryState, state => state.entities);
const selectListviewDeliveryEntity = (recordId: string) =>
  createSelector(
    selectDeliveryEntities,
    entities => entities[recordId]
  );
const selectFullDisplayDeliveryEntities = createSelector(selectFullDisplayRecordId, selectDeliveryEntities, (recordId, deliveryEntities) => deliveryEntities[recordId]);


@Component({
  selector: 'custom-slsp-online-button',
  standalone: true,
  encapsulation: ViewEncapsulation.None,  
  imports: [
    CommonModule,
    TranslateModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    SafeTranslatePipe
  ],
  templateUrl: './slsp-online-button.component.html',
  styleUrls: ['./slsp-online-button.component.scss']
})
export class SlspOnlineButtonComponent {

  private hostComponent$ = new BehaviorSubject<HostComponent>({});
  private mutationObserver?: MutationObserver;
  private destroyRef = inject(DestroyRef);
  private router = inject(SHELL_ROUTER);
  private store = inject(Store);
  private elementRef = inject(ElementRef<HTMLElement>);


  @Input() set hostComponent(value: HostComponent) {
    this.hostComponent$.next(value);
  }

  getRecord$(hostComponent: HostComponent): Observable<PnxDoc> {
      const recordId = hostComponent?.searchResult?.pnx?.control?.recordid?.[0] ?? '';
      return this.store.select(selectFullDisplayRecord).pipe(
          switchMap(record =>
              record
              ? of(record)
              : this.store.select(selectListviewRecord(recordId))
          )
      );
  }


  getDeliveryEntity$(hostComponent: HostComponent): Observable<StoreDeliveryEntity> {
      const recordId = hostComponent?.searchResult?.pnx?.control?.recordid?.[0] ?? '';
      return this.store.select(selectFullDisplayDeliveryEntities).pipe(
          switchMap(record =>
              record
              ? of(record)
              : this.store.select(selectListviewDeliveryEntity(recordId))
          )
      );
  }

  links$: Observable<OnlineButtonVM[]> = this.hostComponent$.pipe(
    switchMap(host =>
      combineLatest({
        record: this.getRecord$(host),
        viewModel: host.viewModel$ ?? of(null),
        deliveryEntity: this.getDeliveryEntity$(host)
      })
    ),
    map(({ record, viewModel, deliveryEntity}) =>
      this.showButtonConditionally(record, viewModel, deliveryEntity)
    ),
    distinctUntilChanged((a, b) =>
      a.length === b.length &&
      a.every((v, i) => v.url === b[i]?.url && v.source === b[i]?.source)
    ),
    withLatestFrom(this.store.select(selectAddons)),
    tap(([links, addons]) => {
      // hide OOTB online button
      if (links.length > 1) {
        this.hideOOTBOnlineButton();
      }
      // if Libkey add-on is activated: if Libkey button appears, hide our button
      if (this.hasLibkeyAddon(addons)) {
        this.observeLibkeyAppearance();
      }
    }),
    map(([links]) => links),

    catchError(err => {
      console.error('**SLSP** : SlspOnlineButtonComponent.links$');
      console.error(err);
      return of([]);
    })
  );

  private showButtonConditionally(
    record: PnxDoc,
    viewModel: HostComponentViewModel | null,
    deliveryEntity: StoreDeliveryEntity
  ): OnlineButtonVM[] {

    /*console.error("start")
    console.error("viewModel",viewModel?.onlineLinks)
    console.error("almaOpenurl",deliveryEntity?.delivery?.almaOpenurl)
    console.error("delivery",deliveryEntity)
    console.error("electronicServices",deliveryEntity?.delivery?.electronicServices?.[0].serviceUrl)
    console.error("linktorsrcadditional",record?.pnx?.links?.linktorsrcadditional)*/

    // OOTB Quicklinks exists → do nothing
    if (viewModel?.onlineLinks?.length) {
      return [];
    }

    // Alma-D → do nothing: 99120192274305503
    if(deliveryEntity?.delivery?.deliveryCategory?.[0] === "Alma-D"){
      return [];
    }

    // Libray Stack → do nothing: cdi_librarystack_primary_159090
    if (this.hasLibraryStackLink(deliveryEntity)){
      return [];
    }

    const links: OnlineButtonVM[] = [];

    // take only first serviceUrl (we show only one)
    const electronicService = deliveryEntity?.delivery?.electronicServices?.[0];
    if (electronicService?.serviceUrl) {
      // external data + /view/action/uresolver.do?operation=resolveService&package_service_id=17890018850005503&institutionId=5503&customerId=5500&VE=true z.B. e-maps
      links.push({
        url: electronicService.serviceUrl,
        source: 'electronicServices'
      });
    } else {
      // additional direct link from CDI 
      // https://knowledge.exlibrisgroup.com/Primo/Content_Corner/Central_Discovery_Index/Documentation_and_Training/Documentation_and_Training_(English)/CDI_-_The_Central_Discovery_Index/050CDI_and_Linking_to_Electronic_Full_Text 
      const raw = record?.pnx?.links?.linktorsrcadditional?.[0];
      if (raw) {
        links.push({
          url: this.extractDollarUrl(raw),
          source: 'pnx'
        });
      }
    }
    /* if the online button is only in fullview, we see in resultList:
    almaOpenurl: https://eu03.alma.exlibrisgroup.com/view/uresolver/41SLSP_ETH/openurl?ctx_enc=info:ofi/enc:UTF-8&ctx_id=10_1&ctx_tim=2026-03-10 07:00:29&ctx_ver=Z39.88-2004&url_ctx_fmt=info:ofi/fmt:kev:mtx:ctx&url_ver=Z39.88-2004&rfr_id=info:sid/primo.exlibrisgroup.com-crossref&rft_val_fmt=info:ofi/fmt:kev:mtx:journal&rft.genre=article&rft.atitle=La+cin%C3%A9aste+d%E2%80%99Hitler%2C+un+monstre+d%E2%80%99%C3%A9go%C3%AFsme+et+de+racisme%3A+%C3%80+propos+du+film+Leni+Riefenstahl%2C+la+lumi%C3%A8re+et+les+ombres%2C+film+documentaire+d%E2%80%99Andres+Veiel%2C+2024&rft.jtitle=Cahiers+d%27histoire+%28Espaces+Marx+%28Association%29%29&rft.au=Maurel%2C+Chlo%C3%A9&rft.date=2025&rft.volume=163&rft.spage=205&rft.epage=208&rft.pages=205-208&rft.issn=1271-6669&rft.eissn=2102-5916&rft_id=info:doi/10.4000%2F14jxy&rft_dat=<crossref>10_4000_14jxy</crossref>&svc_dat=viewit
    */
    
    // link fullview, online section
    // in template check: links.length > 1
    const docId = record?.pnx?.control?.recordid?.[0];
    if (docId) {
      links.push({
        url: this.makePrimoUrl(docId),
        source: 'ViewIt'
      });
    }
    return links;
  }

  private extractDollarUrl(raw: string): string {
    return raw.replace('$$U', '').split('$$')[0];
  }


  private makePrimoUrl(docId: string): string {
    const tree = this.router.parseUrl(this.router.url);
    const params = new URLSearchParams({
      ...tree.queryParams,
      docid: docId
    });
    return `/fulldisplay?${params.toString()}&state=#nui.getit.service_viewit`;
  }

  
  navigate(source: string, url: string, event: Event): void {
    if (source === 'ViewIt') {
      event.preventDefault();
      this.router.navigateByUrl(url);
    } else {
      globalThis.open?.(url, '_blank', 'noopener,noreferrer');
    }
  }


  private hasLibraryStackLink(deliveryEntity: StoreDeliveryEntity | null): boolean {
    return deliveryEntity?.delivery?.link?.some(entry =>
      entry.linkURL?.includes('www.librarystack.org')
    ) ?? false;
  }


  private hasLibkeyAddon(addons: ViewAddon | null): boolean {
    return addons != null && (Object.prototype.hasOwnProperty.call(addons, 'LibKey'));
  }

  
  // DOM Handling
  private getOnlineAvailabilityContainer(): HTMLElement | null {
    return this.elementRef.nativeElement.closest('nde-record-availability') as HTMLElement | null;
  }

  private hideOOTBOnlineButton(): void {
    const container = this.getOnlineAvailabilityContainer();
    if (!container) return;

    const otb = container.querySelector('nde-online-availability');
    this.setElementDisplay(otb, 'none');
  }

  private setElementDisplay(element: Element | null, display: string): void {
    if (element instanceof HTMLElement) {
      element.style.display = display;
    }
  }

  private disconnectLibkeyObserver(): void {
    this.mutationObserver?.disconnect();
    this.mutationObserver = undefined;
  }

  constructor() {
    this.destroyRef.onDestroy(() => this.disconnectLibkeyObserver());
  }

  private observeLibkeyAppearance(): void {
    const container = this.getOnlineAvailabilityContainer();
    if (!container) return;

    if (this.mutationObserver) return;

    this.mutationObserver = new MutationObserver((_m, obs) => {
      const libkey = container.querySelector('.ti-stack-options-container');
      //console.error('**SLSP** : observeLibkeyAppearance - mutation observed, libkey present:', !!libkey);
      if (libkey) {
        obs.disconnect();
        this.mutationObserver = undefined;

        const slspButton = container.querySelector('.slsp-quicklink-container');
        this.setElementDisplay(slspButton, 'none');
      }
    });

    this.mutationObserver.observe(container, {
      childList: true,
      subtree: true
    });
  }
}