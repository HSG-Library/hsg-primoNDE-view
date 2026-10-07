import { Component, DoCheck, Input } from '@angular/core';

@Component({
  selector: 'custom-slsp-rapido-journal-request-form-fields',
  standalone: true,
  imports: [],
  template: '',
  styleUrls: ['./slsp-rapido-journal-request-form-fields.component.scss']
})
export class SlspRapidoJournalRequestFormFieldsComponent implements DoCheck {
  @Input() hostComponent!: any;
  

  ngDoCheck() {
    this.makeVolumeInformationalOnly();
    //console.log('HOST COMPONENT:', this.hostComponent);

    const f = this.hostComponent?.field;
    if (!f || f.key !== 'volume') return;

    const parentKeys = Array.isArray(f.parent?.fieldGroup)
      ? f.parent.fieldGroup.map((x: any) => x?.key).filter(Boolean)
      : [];

    /* console.log('VOLUME_DEBUG', {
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
  }

  private makeVolumeInformationalOnly() {
    const field = this.hostComponent?.field;
    if (!field || field.key !== 'volume' || field.type !== 'custom-input-field') {
      return;
    }

    if (field.props?.requestType !== 'RapidoPhysicalRequest') {
      return;
    }

    field.validators = undefined;
    field.asyncValidators = undefined;

    if (field.validation) {
      field.validation.messages = {};
    }

    const control = field.formControl;
    if (control) {
      control.clearValidators?.();
      control.clearAsyncValidators?.();
      control.setErrors(null);
      control.updateValueAndValidity?.({ emitEvent: false });
    }

    const formControl = field.form?.get?.('volume');
    if (formControl) {
      formControl.clearValidators?.();
      formControl.clearAsyncValidators?.();
      formControl.setErrors(null);
      formControl.updateValueAndValidity?.({ emitEvent: false });
    }
  }


  
}