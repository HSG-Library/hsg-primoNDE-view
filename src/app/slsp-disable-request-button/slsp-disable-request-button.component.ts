import { Component, DoCheck, inject, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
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
  selector: 'custom-slsp-disable-request-button',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './slsp-disable-request-button.component.html',
  styleUrl: './slsp-disable-request-button.component.scss'
})
export class SlspDisableRequestButtonComponent implements DoCheck {
  public delCat: any[] = [];
  // Properties für die Anzeige im Template
  public hasAlmaP: boolean = false;
  public hasAvailableInstitution: boolean = false;
  public almapOrInInstitution: boolean = false;
  public resourceType: any = null;
  @Input() public hostComponent!: any;

  private store = inject(Store);
  private translate = inject(TranslateService);

  public PhysicalWithoutTerms!: boolean;
  public PhysicalWithTerms!: boolean;
  public DigitalWithTerms!: boolean;
  public DigitalWithoutTerms!: boolean;
  public PhysicalJournal!: boolean;
  public TileType!: string;

  public selectedDeliveryEntity: any = null;
  private selectedRecordId: any = null;
  private deliveryEntities: any[] = [];

  ngOnInit() {

    //console.log('RAPIDO hostComponent:', this.hostComponent);


    this.store.subscribe(state => {
      //console.log('RAPIDO FULL STORE:', state);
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
      this.hasAlmaP = this.delCat.includes('Alma-P');
      //console.log('RAPIDO has Alma-P:', this.hasAlmaP);

      const almaInstitutionsList = this.selectedDeliveryEntity?.delivery?.almaInstitutionsList || [];
      this.hasAvailableInstitution = almaInstitutionsList.some((entry: any) => entry.availabilityStatus === 'available_in_institution');
      //console.log('RAPIDO has available_in_institution:', this.hasAvailableInstitution);

      this.almapOrInInstitution = this.hasAlmaP || this.hasAvailableInstitution;
      //console.log('RAPIDO Alma-P or available_in_institution:', this.almapOrInInstitution);

      this.resourceType = this.hostComponent.searchResult.pnx.addata.ristype;
      //console.log('RAPIDO ristype:', this.resourceType);

      this.DigitalWithTerms = this.hostComponent.isDigitalWithTerms;
      //console.log('RAPIDO isdigitalWithTerms:', this.DigitalWithTerms);

      this.DigitalWithoutTerms = this.hostComponent.isDigitalWithoutTerms;
      // console.log('RAPIDO isDigitalWithoutTerms:', this.DigitalWithoutTerms);

      this.PhysicalWithoutTerms = this.hostComponent.isPhysicalWithoutTerms;
      //console.log('RAPIDO isPhysicalWithoutTerms:', this.PhysicalWithoutTerms);

      this.PhysicalWithTerms = this.hostComponent.isPhysicalWithTerms;
      //console.log('RAPIDO isPhysicalWithTerms:', this.PhysicalWithTerms);

      this.PhysicalJournal = this.hostComponent.isPhysicalJournal;
      //console.log('RAPIDO isPhysicalJournal:', this.PhysicalJournal);

      this.TileType = this.hostComponent.tileType;
      // console.log('RAPIDO tileType:', this.TileType);

    } else {
      this.selectedDeliveryEntity = null;
    }
  }

  ngDoCheck() {

    if (this.hostComponent) {
      this.PhysicalWithoutTerms = this.hostComponent.isPhysicalWithoutTerms;
      this.updateSelectedDeliveryEntity();

      const getItBtnLabel = this.translate.instant('nui.ngrs.physical.getitbtn');
      //console.log('RAPIDO getItBtnLabel:', getItBtnLabel);

      if (this.PhysicalWithoutTerms) {
        const btn = document.querySelector(`button[data-qa="rapido.tiles.physicalWithoutTermsTile${getItBtnLabel}"]`) as HTMLButtonElement;
        //console.log('RAPIDO PhysicalWithoutTerms Button:', btn);
        if (btn) {
          btn.disabled = true; // oder false zum Aktivieren
        }

      }


      // console.log('RAPIDO TileType:', this.TileType);
      // console.log('RAPIDO almapOrInInstitution:', this.almapOrInInstitution);
      // console.log('RAPIDO resourceType:', this.resourceType);
      const jourBtn = document.querySelector(`button[data-qa="rapido.tiles.physicalJournal${getItBtnLabel}"]`) as HTMLButtonElement;
      // console.log('RAPIDO JOUR Button:', jourBtn);

      if (this.TileType === 'RapidoPhysicalTile' && this.almapOrInInstitution === false && this.resourceType?.includes('JOUR')) {


        if (jourBtn) {
          jourBtn.disabled = true; // oder false zum Aktivieren
        }

      }
      else {
        if (jourBtn) {
          jourBtn.disabled = false; // oder true zum Deaktivieren
        }
      }
    }

  }
}
