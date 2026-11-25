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
  private lastRefineInProcess?: boolean;
  private latestGeneralState?: {
    chosenOfferInformation?: { offerInformation?: unknown; tileType?: string };
    refined?: boolean;
  };
  private lastPublicationDate: unknown;
  private hasPublicationDate = false;

  @Input() hostComponent!: any;

  ngOnInit() {
    this.lastRefineInProcess = this.hostComponent?.refineInProcess;
    this.storeSubscription = this.store.subscribe(state => {
      this.latestGeneralState = state['ngrs-general'];
      this.latestOfferInfo = this.latestGeneralState?.chosenOfferInformation?.offerInformation;
      this.latestTileType = this.latestGeneralState?.chosenOfferInformation?.tileType;
      this.updateRequestButtonState();
      this.updateRefineButtonState();
    });
  }

  ngDoCheck() {
    if (this.latestTileType !== 'physicalJournal') {
      return;
    }

    const publicationDateControl = this.hostComponent?.form?.controls?.publicationDate;
    if (publicationDateControl) {
      const publicationDate = publicationDateControl.value;
      if (this.hasPublicationDate && publicationDate !== this.lastPublicationDate) {
        this.resetOfferInformation();
      }
      this.lastPublicationDate = publicationDate;
      this.hasPublicationDate = true;
    }

    this.updateRefineButtonState();

    const currentRefineInProcess = this.hostComponent?.refineInProcess;
    if (currentRefineInProcess !== this.lastRefineInProcess) {
      this.lastRefineInProcess = currentRefineInProcess;
      this.updateRequestButtonState();
    }
  }

  private resetOfferInformation() {
    this.latestOfferInfo = undefined;
    if (this.latestGeneralState?.chosenOfferInformation) {
      this.latestGeneralState.chosenOfferInformation.offerInformation = undefined;
    }
    if (this.latestGeneralState) {
      this.latestGeneralState.refined = false;
    }
    this.updateRequestButtonState();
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
    refineButton.disabled =
      this.latestOfferInfo !== undefined || !/^\d{4}$/.test(String(publicationDate ?? ''));
  }

  ngOnDestroy() {
    this.storeSubscription?.unsubscribe();
  }
}
