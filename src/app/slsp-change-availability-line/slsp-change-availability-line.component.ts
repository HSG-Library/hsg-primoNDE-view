// change text of availability line in full display view for Alma-P records with no inventory,
// based on almaInstitutionsList availabilityStatus

import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, Input, AfterViewInit, OnDestroy, ElementRef } from '@angular/core';
import { Store, createFeatureSelector, createSelector } from '@ngrx/store';
import { TranslateService } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SlspUtilsService } from '../services/slsp-utils.service';

import { BehaviorSubject, catchError, filter, map, merge, Observable, of, switchMap } from 'rxjs';

// types, interfaces
interface StoreDeliveryEntity {
  delivery?: {
    availability?: string[];
    deliveryCategory?: string[];
    electronicServices?: Array<{
      serviceUrl?: string;
    }>;
    almaInstitutionsList?: Array<{
      availabilityStatus?: string;
    }>;
    link?: Array<{
      linkURL?: string;
    }>;
  };
}
type DeliveryEntity = Record<string, any>;
type DeliveryObject = Record<string, DeliveryEntity>;
type DeliveryEntities = {entities: DeliveryObject}
type FullDisplayState = {selectedRecordId:string};

const AVAILABILITY_TRANSLATION_KEYS = {
  print: 'slsp.changeAvailability.otherInstitution.print',
  online: 'slsp.changeAvailability.otherInstitution.online',
  both: 'slsp.changeAvailability.otherInstitution.printAndOnline'  
} as const;

interface HostComponent {
  searchResult?: {
    pnx?: {
      control?: {
        recordid?: string[];
      };
    };
  };
}

// store selectors
const selectFullDisplayState = createFeatureSelector<FullDisplayState>('full-display');
const selectFullDisplayRecordId = createSelector(selectFullDisplayState, state => state.selectedRecordId);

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
  selector: 'custom-slsp-change-availability-line',
  standalone: true,
  imports: [CommonModule],
  template: '',
  styleUrl: './slsp-change-availability-line.component.scss'
})
export class SlspChangeAvailabilityLineComponent implements AfterViewInit, OnDestroy {

  private readonly store = inject(Store);
  private readonly translate = inject(TranslateService);
  private readonly slspUtilsService = inject(SlspUtilsService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly el = inject(ElementRef);

  private hostComponent$ = new BehaviorSubject<HostComponent>({});
  private mutationObserver: MutationObserver | null = null;
  
  @Input() set hostComponent(value: HostComponent) {
    this.hostComponent$.next(value);
  }

  private getDeliveryEntity$(hostComponent: HostComponent): Observable<StoreDeliveryEntity | null> {
    const recordId = hostComponent?.searchResult?.pnx?.control?.recordid?.[0] ?? '';

    if (!recordId) {
      return of(null);
    }

    return this.store.select(selectFullDisplayDeliveryEntities).pipe(
      switchMap(fullDisplayDeliveryEntity =>
        fullDisplayDeliveryEntity
          ? of(fullDisplayDeliveryEntity)
          : this.store.select(selectListviewDeliveryEntity(recordId))
      ),
      map(deliveryEntity => deliveryEntity ?? null)
    );
  }

  availabilityText$: Observable<string> = merge(
    this.hostComponent$,
    this.translate.onLangChange.pipe(switchMap(() => this.hostComponent$))
  ).pipe(
    // get delivery object
    switchMap(host => this.getDeliveryEntity$(host)),
    // check if another availability text is needed
    map(deliveryEntity => checkAvailabilityTranslationKey(deliveryEntity?.delivery)),
    // stop if no better availability text is needed
    filter((translationKey): translationKey is string => translationKey !== null),
    // retrieve text from codetable
    switchMap(translationKey => translationKey ? this.translate.stream(translationKey) : of('')),
    // error handling
    catchError((err: unknown) => {
      console.error('**SLSP** : SlspChangeAvailabilityLineComponent.availabilityText$');
      console.error(err);
      return of('');
    }),
  );

  ngAfterViewInit(): void {
    this.availabilityText$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(text => this.updateAvailabilityCodeText(text));
  }

  ngOnDestroy(): void {
    if (this.mutationObserver) {
      this.mutationObserver.disconnect();
      this.mutationObserver = null;
    }
  }

  private updateAvailabilityCodeText(text: string): void {
    const hostElement = this.el.nativeElement?.parentElement?.parentElement as HTMLElement | null;
    const selector = 'button .availability-code';
    //const selector = '.mdc-button__label > span';
    // mdc-button__label span  -- cdi_globaltitleindex_catalog_44617012  --- Further request options
    // mdc-button__label span.availability-code  --  991093191089705501  -- check for available services
    const element = hostElement?.querySelector<HTMLElement>(selector);
    const sanitizedText = this.slspUtilsService.sanitizeHtml(text) ?? '';
    if (element) {
      this.disconnectMutationObserver();
      element.innerHTML = sanitizedText;
      this.updateButtonAriaLabel(element, sanitizedText);
      return;
    }

    // If element doesn't exist yet, observe DOM for its insertion
    if (hostElement) {
      this.observeForElement(hostElement, selector, sanitizedText);
    }
  }

  private observeForElement(hostElement: HTMLElement, selector: string, text: string): void {
    // Stop any existing observer
    if (this.mutationObserver) {
      this.mutationObserver.disconnect();
    }

    this.mutationObserver = new MutationObserver(() => {
      const element = hostElement.querySelector<HTMLElement>(selector);
      if (element) {
        element.innerHTML = text;
        this.updateButtonAriaLabel(element, text);
        this.disconnectMutationObserver();
      }
    });

    // Observe only the local result container for DOM changes
    this.mutationObserver.observe(hostElement, {
      childList: true,
      subtree: true,
      attributes: false,
      characterData: false
    });
  }

  private disconnectMutationObserver(): void {
    this.mutationObserver?.disconnect();
    this.mutationObserver = null;
  }

  private updateButtonAriaLabel(labelElement: HTMLElement, sanitizedHtmlText: string): void {
    const buttonElement = labelElement.closest('button.mdc-button') as HTMLButtonElement | null;
    if (!buttonElement) {
      return;
    }

    const tempElement = document.createElement('div');
    tempElement.innerHTML = sanitizedHtmlText;

    // Preserve word boundaries when HTML contains line breaks or block-level elements.
    tempElement.querySelectorAll('br').forEach(br => {
      br.replaceWith(document.createTextNode(' '));
    });

    tempElement
      .querySelectorAll('p,div,li,ul,ol,section,article,header,footer,h1,h2,h3,h4,h5,h6')
      .forEach(el => {
        el.insertAdjacentText('beforebegin', ' ');
        el.insertAdjacentText('afterend', ' ');
      });

    const ariaLabel = tempElement.textContent?.replace(/\s+/g, ' ').trim() ?? '';
    buttonElement.setAttribute('aria-label', ariaLabel);
  }

}

export function checkAvailabilityTranslationKey(delivery?: StoreDeliveryEntity['delivery']): string | null {
  if (!delivery) {
    return null;
  }
  //console.error("SlspChangeAvailabilityLineComponent delivery",delivery)
  const isAlmaP = delivery.deliveryCategory?.includes('Alma-P') ?? false;
  const isNoInventory = delivery.availability?.[0] === 'no_inventory';
  if (!isNoInventory || !isAlmaP) {
    return null;
  }

  const almaInstitutionsList = delivery.almaInstitutionsList ?? [];

  const hasAvailableInInstitution = almaInstitutionsList.some(
    institution => institution.availabilityStatus === 'available_in_institution'
  );
  const hasAvailableOnline = almaInstitutionsList.some(
    institution => institution.availabilityStatus === 'available_online'
  );
  if (hasAvailableInInstitution && hasAvailableOnline) {
    return AVAILABILITY_TRANSLATION_KEYS.both;
  }

  if (hasAvailableInInstitution) {
    return AVAILABILITY_TRANSLATION_KEYS.print;
  }

  if (hasAvailableOnline) {
    return AVAILABILITY_TRANSLATION_KEYS.online;
  }

  return null;

}