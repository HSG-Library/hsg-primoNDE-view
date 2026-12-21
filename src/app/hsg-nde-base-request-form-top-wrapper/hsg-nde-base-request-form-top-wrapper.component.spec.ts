import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';
import { RequestFormValue } from '../models/hsg.models';
import { HsgStoreService } from '../services/hsg-store.service';
import { HsgNdeBaseRequestFormTopWrapperComponent } from './hsg-nde-base-request-form-top-wrapper.component';

describe('HsgNdeBaseRequestFormTopWrapperComponent', () => {
  let fixture: ComponentFixture<HsgNdeBaseRequestFormTopWrapperComponent>;
  let requestForm: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        HsgNdeBaseRequestFormTopWrapperComponent,
        TranslateModule.forRoot(),
      ],
      providers: [
        {
          provide: HsgStoreService,
          useValue: { fullDisplayHoldingLibraryCodes: signal(['HSG']) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HsgNdeBaseRequestFormTopWrapperComponent);
    requestForm = document.createElement('nde-base-request-form');
    requestForm.innerHTML =
      '<form><mat-dialog-content></mat-dialog-content></form>';
    requestForm.prepend(fixture.nativeElement);
    document.body.appendChild(requestForm);
  });

  afterEach(() => {
    fixture.destroy();
    requestForm.remove();
  });

  it('passes the host to both components and follows pickup changes', () => {
    const formValue = new BehaviorSubject<RequestFormValue>({
      pickupLocation: 'other',
    });
    fixture.componentRef.setInput('hostComponent', {
      formType: 'AlmaDigitization',
      form: {
        get value() {
          return formValue.value;
        },
        valueChanges: formValue.asObservable(),
      },
    });
    fixture.detectChanges();

    const dialogContent = requestForm.querySelector('mat-dialog-content');
    expect(
      dialogContent?.nextElementSibling?.classList.contains(
        'slsp-form-fees-link',
      ),
    ).toBeTrue();
    expect(requestForm.querySelector('.hsg-pickup-info')).toBeNull();

    formValue.next({ pickupLocation: '619134100005506$$LIBRARY' });
    fixture.detectChanges();
    expect(requestForm.querySelector('.hsg-pickup-info')).not.toBeNull();
  });

  it('forwards later host changes to the fees link', () => {
    fixture.componentRef.setInput('hostComponent', { formType: 'AlmaLoan' });
    fixture.detectChanges();
    expect(requestForm.querySelector('.slsp-form-fees-link')).toBeNull();

    fixture.componentRef.setInput('hostComponent', {
      formType: 'AlmaDigitization',
    });
    fixture.detectChanges();
    expect(requestForm.querySelector('.slsp-form-fees-link')).not.toBeNull();
  });
});
