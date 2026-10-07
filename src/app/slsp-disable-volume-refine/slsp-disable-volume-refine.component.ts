import { Component, DoCheck, Input } from '@angular/core';

@Component({
  selector: 'custom-slsp-disable-volume-refine',
  standalone: true,
  imports: [],
  template: ''
})
export class SlspDisableVolumeRefineComponent implements DoCheck {
  @Input() hostComponent!: any;

  ngDoCheck() {
    this.tryDisableVolumeRefine();
  }

  private tryDisableVolumeRefine() {
    const field = this.hostComponent?.field;
    console.log('HOST COMPONENT field:', field);

    if (!field || field.key !== 'volume' || field.type !== 'custom-input-field') {
      return;
    }

    if (field.props?.requestType !== 'RapidoPhysicalRequest') {
      return;
    }

    const validators = field.validators;
    const fieldNeedsRefine = validators?.fieldNeedsRefine;
    console.log('HOST COMPONENT fieldNeedsRefine:', fieldNeedsRefine);

    if (!fieldNeedsRefine) {
      return;
    }

    if (typeof fieldNeedsRefine === 'function') {
      field.validators.fieldNeedsRefine = () => true;
    } else if (typeof fieldNeedsRefine === 'object') {
      fieldNeedsRefine.expression = () => true;
      if ('message' in fieldNeedsRefine) {
        fieldNeedsRefine.message = '';
      }
    }

    if (field.validation?.messages?.fieldNeedsRefine) {
      field.validation.messages.fieldNeedsRefine = '';
    }

    const control = field.formControl;
    console.log('HOST COMPONENT control errors before:', control?.errors);
    const currentErrors = control?.errors as Record<string, unknown> | null | undefined;
    if (currentErrors && 'fieldNeedsRefine' in currentErrors) {
      const { fieldNeedsRefine: _removed, ...rest } = currentErrors;
      control?.setErrors(Object.keys(rest).length ? rest : null);
    console.log('HOST COMPONENT control errors after:', control?.errors);
    }

    control?.updateValueAndValidity?.({ emitEvent: false });
  }
}