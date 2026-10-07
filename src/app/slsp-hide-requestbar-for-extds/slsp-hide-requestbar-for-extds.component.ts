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
    this.applyRequestSectionVisibilityWithRetry(this.hasExtNotRestrictedAvailability());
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
    const target = document.getElementById(this.requestSectionId);
    if (!target) {
      return;
    }

    target.style.display = shouldHide ? 'none' : '';
    target.setAttribute('aria-hidden', shouldHide ? 'true' : 'false');
  }

  private hasExtNotRestrictedAvailability(): boolean {
    const value = this.availability as any;

    if (typeof value === 'string') {
      return value === 'ext_not_restricted';
    }

    if (Array.isArray(value)) {
      return value.some(item => {
        if (typeof item === 'string') {
          return item === 'ext_not_restricted';
        }

        if (item && typeof item === 'object') {
          return Object.values(item).includes('ext_not_restricted');
        }

        return false;
      });
    }

    return false;
  }
}