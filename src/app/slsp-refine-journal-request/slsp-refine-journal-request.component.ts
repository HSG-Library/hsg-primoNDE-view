import { Component, DoCheck, OnDestroy, OnInit, inject, Input } from '@angular/core';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';

@Component({
  selector: 'custom-slsp-refine-journal-request',
  standalone: true,
  imports: [],
  templateUrl: './slsp-refine-journal-request.component.html',
  styleUrl: './slsp-refine-journal-request.component.scss'
})
export class SlspRefineJournalRequestComponent implements OnInit, DoCheck, OnDestroy {
  private store = inject(Store);
  private storeSubscription?: Subscription;
  private latestOfferInfo: unknown;
  private latestTileType?: string;
  private hasOffer?: boolean;
  private lastRefineInProcess?: boolean;

  @Input() hostComponent!: any;

  ngOnInit() {
    

    this.lastRefineInProcess = this.hostComponent?.refineInProcess;
    

    this.storeSubscription = this.store.subscribe(state => {
      this.latestOfferInfo = state['ngrs-general']?.chosenOfferInformation?.offerInformation;
      this.latestTileType = state['ngrs-general']?.chosenOfferInformation?.tileType;

       //console.log('FULL STORE, offerInformation:', this.latestOfferInfo);
       //console.log('FULL STORE, state:', state);
       //console.log('FULL STORE, refined:', state["ngrs-general"].refined);

       
       
      this.updateRequestButtonState();
    });
  }

  ngDoCheck() {
    if (this.latestTileType !== 'physicalJournal') {
      return;
    }
    //console.log('HOST COMPONENT isDisabled:', this.hostComponent?.isDisabled);
    // console.log('HOST COMPONENT:', this.hostComponent);
    // console.log('HOST COMPONENT offer[Symbol(SIGNAL)].value', this.hostComponent.offer());
     //console.log('HOST COMPONENT refineInProcess:', this.hostComponent?.refineInProcess);
    // console.log('offer unavailableResource:', this.hostComponent.offer().offerInformation?.unavailableResource);
  
    this.updateRefineButtonState();

    const currentRefineInProcess = this.hostComponent?.refineInProcess;

    if (currentRefineInProcess !== this.lastRefineInProcess) {
      //console.log('HOST COMPONENT refineInProcess changed:', currentRefineInProcess);
      this.lastRefineInProcess = currentRefineInProcess;
      this.updateRequestButtonState();
    }
  }

  private updateRequestButtonState() {
    const requestButton = document.querySelector(
      '.submit-btn.mdc-button.mat-mdc-unelevated-button.mat-mdc-button-base'
    ) as HTMLButtonElement | null;

    if (!requestButton) {
      return;
    }

    // Only control the request button for physical journal tiles.
    if (this.latestTileType !== 'physicalJournal') {
      if (requestButton.dataset['physicalJournalOverride'] === 'true') {
        requestButton.disabled = false;
        delete requestButton.dataset['physicalJournalOverride'];
      }
      return;
    }

    requestButton.disabled = this.latestOfferInfo === undefined || !!this.hostComponent?.refineInProcess;
    requestButton.dataset['physicalJournalOverride'] = 'true';
  }

  private updateRefineButtonState() {
    const refineButton = document.querySelector(
      'nde-formly-refine-offer-button button'
    ) as HTMLButtonElement | null;

    if (!refineButton) {
      return;
    }

    const publicationDate = this.hostComponent?.form?.controls?.publicationDate?.value;
    refineButton.disabled = !/^\d{4}$/.test(String(publicationDate ?? ''));
  }

  ngOnDestroy() {
    this.storeSubscription?.unsubscribe();
  }
}
