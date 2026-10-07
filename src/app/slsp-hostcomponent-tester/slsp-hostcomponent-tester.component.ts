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
/*
    const f = this.hostComponent?.field;
    if (!f || f.key !== 'volume') return;

    const parentKeys = Array.isArray(f.parent?.fieldGroup)
      ? f.parent.fieldGroup.map((x: any) => x?.key).filter(Boolean)
      : [];

    console.log('VOLUME_DEBUG', {
      key: f.key,
      type: f.type,
      requestType: f.props?.requestType,
      validatorsKeys: f.validators ? Object.keys(f.validators) : [],
      hasFieldNeedsRefine: !!f.validators?.fieldNeedsRefine,
      fieldNeedsRefineShape: typeof f.validators?.fieldNeedsRefine,
      asyncValidatorsKeys: f.asyncValidators ? Object.keys(f.asyncValidators) : [],
      validationKeys: f.validation ? Object.keys(f.validation) : [],
      controlValue: f.formControl?.value,
      controlErrors: f.formControl?.errors,
      hasControlValidatorFn: !!f.formControl?.validator,
      volumeControlErrorsFromForm: f.form?.get('volume')?.errors,
      parentKeys
    }); */

    //console.log('HOST COMPONENT field.key:', this.hostComponent.field.key);

    //console.log('HOST COMPONENT:', this.hostComponent.landingSvc.assetPath.dashedVid);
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
      // console.log('FULL STORE, refined:', state["ngrs-general"].refined);
      //console.log('FULL STORE, offerInformation:', state["ngrs-general"].chosenOfferInformation.offerInformation);


      //state.viewConfig.config.customization.libraryLogo = 'custom/MOCKINST-MOCKVID/assets/images/library-logo-neg.png';
      //console.log('FULL STORE chosenPlaceRadio:', state["ngrs-general"].chosenPickupInformation.chosenPlaceRadio);
      // console.log('FULL STORE institutionName:', state["ngrs-general"].chosenPickupInformation.pickupInformation.institutionName);
      //console.log('FULL STORE entities:', state.Delivery.entities);
    });
    //const labelElement = document.querySelector('.cdk-overlay-container .add-label-popup-message');
    //console.log('Label Element:', labelElement);
  }
}