import { Component, inject, Input, OnDestroy, OnInit } from '@angular/core';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { Store } from '@ngrx/store';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

interface ItemState {
  selectedRecordId: string;
}

interface DeliveryState {
  entities: any;
}

const selectItemFeature = createFeatureSelector<ItemState>('full-display');
const selectDeliveryFeature = createFeatureSelector<DeliveryState>('Delivery');
const selectSelectedRecordId = createSelector(selectItemFeature, state => state.selectedRecordId);
const selectDeliveryEntities = createSelector(selectDeliveryFeature, state => state.entities);

@Component({
  selector: 'custom-slsp-hide-requestbar-for-extds',
  standalone: true,
  imports: [],
  templateUrl: './slsp-hide-requestbar-for-extds.component.html',
  styleUrl: './slsp-hide-requestbar-for-extds.component.scss'
})
export class SlspHideRequestbarForExtdsComponent implements OnInit, OnDestroy {

  private store = inject(Store);
  private destroy$ = new Subject<void>();
  private reapplyTimeouts: number[] = [];
  private skipLinksObserver?: MutationObserver;
  private shouldHideRequestSection = false;

  public selectedDeliveryEntity: any = null;
  private selectedRecordId: string | null = null;
  private deliveryEntities: any[] = [];
  public availability: any[] = [];

  private readonly requestSectionId = 'nde.request.title';

  @Input() hostComponent!: any;

  ngOnInit() {
    this.store.select(selectSelectedRecordId)
      .pipe(takeUntil(this.destroy$))
      .subscribe(value => {
        this.selectedRecordId = value;
        this.updateSelectedDeliveryEntity();
      });

    this.store.select(selectDeliveryEntities)
      .pipe(takeUntil(this.destroy$))
      .subscribe(value => {
        this.deliveryEntities = Array.isArray(value) ? value : Object.values(value || {});
        this.updateSelectedDeliveryEntity();
      });
  }

  ngOnDestroy() {
    this.reapplyTimeouts.forEach(id => window.clearTimeout(id));
    this.skipLinksObserver?.disconnect();
    this.destroy$.next();
    this.destroy$.complete();
  }

  private updateSelectedDeliveryEntity() {
    if (!this.selectedRecordId || this.deliveryEntities.length === 0) {
      return;
    }

    this.selectedDeliveryEntity = this.deliveryEntities.find(
      entity => entity && entity.recordId === this.selectedRecordId
    ) || null;

    this.availability = this.selectedDeliveryEntity?.delivery?.availability || [];
    const shouldHide = this.hasExtNotRestrictedAvailability();
    if (!shouldHide && !this.shouldHideRequestSection) {
      return;
    }

    this.applyRequestSectionVisibilityWithRetry(shouldHide);
  }

  private applyRequestSectionVisibilityWithRetry(shouldHide: boolean): void {
    this.reapplyTimeouts.forEach(id => window.clearTimeout(id));
    this.reapplyTimeouts = [];

    [0, 50, 200].forEach(delay => {
      const id = window.setTimeout(() => {
        this.applyRequestSectionVisibility(shouldHide);
      }, delay);
      this.reapplyTimeouts.push(id);
    });
  }

  private applyRequestSectionVisibility(shouldHide: boolean): void {
    this.shouldHideRequestSection = shouldHide;

    const target = document.getElementById(this.requestSectionId);
    if (target) {
      target.style.display = shouldHide ? 'none' : '';
      target.setAttribute('aria-hidden', shouldHide ? 'true' : 'false');
    }

    if (shouldHide) {
      this.observeSkipToRequestLink();
      this.applySkipToRequestLinkVisibility();
      return;
    }

    this.skipLinksObserver?.disconnect();
    this.skipLinksObserver = undefined;
    this.applySkipToRequestLinkVisibility();
  }

  private observeSkipToRequestLink(): void {
    if (this.skipLinksObserver) {
      return;
    }

    this.skipLinksObserver = new MutationObserver(() => {
      if (this.shouldHideRequestSection) {
        this.applySkipToRequestLinkVisibility();
      }
    });

    this.skipLinksObserver.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  private applySkipToRequestLinkVisibility(): void {
    const skipButtons = document.querySelectorAll('nde-skip-links button');
    const requestSkipLabels = new Set([
      'skip to request',
      'weiter zu vormerkung',
      'passer à demande',
      'passa a richiesta'
    ]);

    skipButtons.forEach(button => {
      const label = button.textContent?.replace(/\s+/g, ' ').trim().toLowerCase();
      if (!label || !requestSkipLabels.has(label)) {
        return;
      }

      const container = button.parentElement;
      if (!container) {
        return;
      }

      container.style.display = this.shouldHideRequestSection ? 'none' : '';
      container.setAttribute('aria-hidden', this.shouldHideRequestSection ? 'true' : 'false');
    });
  }

  private hasExtNotRestrictedAvailability(): boolean {
    const value = this.availability as any;
    const hiddenAvailabilityValues = ['ext_not_restricted', 'ext_restrictedWithLink'];

    if (typeof value === 'string') {
      return hiddenAvailabilityValues.includes(value);
    }

    if (Array.isArray(value)) {
      return value.some(item => {
        if (typeof item === 'string') {
          return hiddenAvailabilityValues.includes(item);
        }

        if (item && typeof item === 'object') {
          return Object.values(item).some(itemValue =>
            typeof itemValue === 'string' && hiddenAvailabilityValues.includes(itemValue)
          );
        }

        return false;
      });
    }

    return false;
  }
}
