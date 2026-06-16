import { Component, inject, Input } from '@angular/core';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { Store } from '@ngrx/store';

interface ItemState {
  selectedRecordId: string;
}
interface SearchState {
  entities: any;
}
interface RefinedState {
  refined: boolean;
}
interface ChosenOfferInformationState {
  chosenOfferInformation: any;
}


const selectItemFeature = createFeatureSelector<ItemState>('full-display');
const selectSearchFeature = createFeatureSelector<SearchState>('Search');
const selectRefinedFeature = createFeatureSelector<RefinedState>('ngrs-general');
const selectChosenOfferInformationFeature = createFeatureSelector<ChosenOfferInformationState>('ngrs-general');
const selectSelectedRecordId = createSelector(selectItemFeature, state => state.selectedRecordId);
const selectSearchEntities = createSelector(selectSearchFeature, state => state.entities);
const selectRefined = createSelector(selectRefinedFeature, state => state.refined);
const selectChosenOfferInformation = createSelector(selectChosenOfferInformationFeature, state => state.chosenOfferInformation.offerInformation);

@Component({
  selector: 'custom-slsp-multivolume-request',
  standalone: true,
  imports: [],
  templateUrl: './slsp-multivolume-request.component.html',
  styleUrl: './slsp-multivolume-request.component.scss'
})
export class SlspMultivolumeRequestComponent {
  private store = inject(Store);
  public resourceType: any[] = [];
  public isJournal: boolean = false;
  public selectedSearchEntity: any = null;
  private selectedRecordId: any = null;
  private searchEntities: any[] = [];
  isRefined = this.store.selectSignal(selectRefined);
  isRefined$ = this.store.select(selectRefined);
  chosenOfferInformation$ = this.store.select(selectChosenOfferInformation);
  private _isRefinedValue: boolean = false;
  private _chosenOfferInfo: any = undefined;

  @Input() hostComponent!: any;


  private subscriptions: any[] = [];

  ngOnInit() {
    // Subscriptions nur einmalig anlegen
    this.subscriptions.push(
      this.store.select(selectSelectedRecordId).subscribe(value => {
        this.selectedRecordId = value;
        this.updateSelectedSearchEntity();
        this.disableRequestButton();
      })
    );
    this.subscriptions.push(
      this.store.select(selectSearchEntities).subscribe(value => {
        this.searchEntities = value || {};
        this.updateSelectedSearchEntity();
        this.disableRequestButton();
      })
    );
    this.subscriptions.push(
      this.isRefined$.subscribe(value => {
        this._isRefinedValue = value;
        this.disableRequestButton();
      })
    );
    this.subscriptions.push(
      this.chosenOfferInformation$.subscribe(value => {
        this._chosenOfferInfo = value;
        this.disableRequestButton();
      })
    );
  }

  ngOnDestroy() {
    // Alle Subscriptions aufräumen
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  private updateSelectedSearchEntity() {
    if (this.selectedRecordId && this.searchEntities) {
      this.selectedSearchEntity = this.searchEntities[this.selectedRecordId] || null;
      this.resourceType = this.selectedSearchEntity?.pnx?.addata?.ristype || [];
      this.isJournal = this.resourceType.includes('JOUR');
      //console.log('RAPIDO Resource Type:', this.resourceType);
      //console.log('RAPIDO is Journal:', this.isJournal);
      //console.log('RAPIDO Selected Search Entity:', this.selectedSearchEntity);
      //console.log('RAPIDO Selected Search Entity Ristype:', this.selectedSearchEntity?.pnx?.addata?.ristype);
    }
  }
  private disableRequestButton() {
    const btn = document.querySelector('nde-base-request-form button.submit-btn.mdc-button.mat-mdc-unelevated-button.mat-mdc-button-base') as HTMLButtonElement;
    //console.log('RAPIDO Request Button:', btn);
    // Use stored values to check conditions
    if (!this.isJournal && this._chosenOfferInfo === undefined && this._isRefinedValue === true) {
      if (btn) {
        btn.disabled = true;
      }
    } else {
      if (btn) {
        btn.disabled = false;
      }
    }
  }
}
