import { Component, inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { Store } from '@ngrx/store';


interface UserState {
  isLoggedIn: boolean;
}

interface GeneralState {
  refined: boolean;
}

const selectUserFeature = createFeatureSelector<UserState>('user');
const selectGeneralFeature = createFeatureSelector<GeneralState>('ngrs-general');

const selectIsLoggedIn = createSelector(selectUserFeature, state => state.isLoggedIn);
const selectRefined = createSelector(selectGeneralFeature, state => state.refined);

@Component({
  selector: 'custom-slsp-hostcomponent-tester',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './slsp-hostcomponent-tester.component.html',
  styleUrl: './slsp-hostcomponent-tester.component.scss'
})


export class SlspHostcomponentTesterComponent {
  private store = inject(Store);

  isLoggedIn = this.store.selectSignal(selectIsLoggedIn);
  isRefined = this.store.selectSignal(selectRefined);
  isLoggedIn$ = this.store.select(selectIsLoggedIn);
  isRefined$ = this.store.select(selectRefined);


  @Input() hostComponent!: any;

  ngOnInit() {
    console.log('HOST COMPONENT:', this.hostComponent);

   //console.log('HOST COMPONENT collection.pid.value:', this.hostComponent.collection.pid.value);
    //console.log('HOST COMPONENT result.renewstatuses.renewstatus[0]:', this.hostComponent.result.renewstatuses.renewstatus[0]);


    //console.log('HOST COMPONENT fullViewService.fullServiceMtToFullServiceSectionMap:', this.hostComponent.fullViewService.fullServiceMtToFullServiceSectionMap["nde.request.title"]);

    // this.hostComponent.fullViewService.fullServiceMtToFullServiceSectionMap["nde.request.title"] = '';

    // console.log('source format:', this.hostComponent.searchResult.pnx.control.sourceformat);
    // console.log('source system:', this.hostComponent.searchResult.pnx.control.sourcesystem);
    // console.log('display source:', this.hostComponent.searchResult.pnx.display.source);
    // console.log('display rights:', this.hostComponent.searchResult.pnx.display.rights);


    //console.log('isLoggedIn (Signal):', this.isLoggedIn());
    //console.log('isRefined (Signal):', this.isRefined());

    //   this.isLoggedIn$.subscribe(value =>
    //   console.log('isLoggedIn (Observable):', value)
    // );
    //this.isRefined$.subscribe(value =>
    //console.log('isRefined (Observable):', value)
    // );

    this.store.subscribe(state => {
      console.log('FULL STORE, state:', state);
      // console.log('FULL STORE, renewstatus:', state.account.loansList[0].renewstatuses.renewstatus[0]);
      //console.log('FULL STORE, digitalAvailabilityCheck:', state['ngrs-general'].digitalAvailabilityCheck.status);


      //state.viewConfig.config.customization.libraryLogo = 'custom/MOCKINST-MOCKVID/assets/images/library-logo-neg.png';
      //console.log('FULL STORE chosenPlaceRadio:', state["ngrs-general"].chosenPickupInformation.chosenPlaceRadio);
      // console.log('FULL STORE institutionName:', state["ngrs-general"].chosenPickupInformation.pickupInformation.institutionName);
      //console.log('FULL STORE entities:', state.Delivery.entities);
    });
    //const labelElement = document.querySelector('.cdk-overlay-container .add-label-popup-message');
    //console.log('Label Element:', labelElement);
  }
}

