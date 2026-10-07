import { Component, inject, Input } from '@angular/core';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { Store } from '@ngrx/store';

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
export class SlspHideRequestbarForExtdsComponent {

  private store = inject(Store);

  public selectedDeliveryEntity: any = null;
  private selectedRecordId: any = null;
  private deliveryEntities: any[] = [];

  public delCat: any[] = [];
  public availability: any[] = [];

   @Input() hostComponent!: any;

  ngOnInit() {
    console.log('HOST COMPONENT:', this.hostComponent);

    this.store.subscribe(state => {
      console.log('FULL STORE, state:', state);
    });

    // Subscribe to selectedRecordId
    this.store.select(selectSelectedRecordId).subscribe(value => {
      this.selectedRecordId = value;
      this.updateSelectedDeliveryEntity();
      //console.log('RAPIDO Selected Record ID (Observable):', value);
    });

    // Subscribe to deliveryEntities
    this.store.select(selectDeliveryEntities).subscribe(value => {
      this.deliveryEntities = Array.isArray(value) ? value : Object.values(value || {});
      this.updateSelectedDeliveryEntity();
      // console.log('RAPIDO Delivery Entities (Observable):', value);
    });

  }
  private updateSelectedDeliveryEntity() {
    if (this.selectedRecordId && this.deliveryEntities.length > 0) {
      this.selectedDeliveryEntity = this.deliveryEntities.find(
        entity => entity && (entity.recordId === this.selectedRecordId)
      ) || null;


      this.delCat = this.selectedDeliveryEntity?.delivery?.deliveryCategory || [];
      console.log('SLSP Selected Delivery Entity:', this.selectedDeliveryEntity);
      console.log('SLSP Delivery Category:', this.delCat);

      this.availability = this.selectedDeliveryEntity?.delivery?.availability || [];
      console.log('SLSP Availability:', this.availability);

      const requestTitleMap = this.hostComponent.fullViewService.fullServiceMtToFullServiceSectionMap;
      if (this.hasExtNotRestrictedAvailability()) {
        requestTitleMap["nde.request.title"] = '';
      } else if (requestTitleMap["nde.request.title"] !== 'requests') {
        requestTitleMap["nde.request.title"] = 'requests';
      }

      // this.applyDebugBorder(this.hasExtNotRestrictedAvailability());
    }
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