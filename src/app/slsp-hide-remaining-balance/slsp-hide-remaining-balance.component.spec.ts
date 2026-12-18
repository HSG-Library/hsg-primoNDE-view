import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Subject } from 'rxjs';

import { SlspHideRemainingBalanceComponent } from './slsp-hide-remaining-balance.component';

describe('SlspHideRemainingBalanceComponent', () => {
  let fixture: ComponentFixture<SlspHideRemainingBalanceComponent>;
  let translate: jasmine.SpyObj<TranslateService>;

  beforeEach(async () => {
    translate = jasmine.createSpyObj<TranslateService>('TranslateService', ['get']);

    await TestBed.configureTestingModule({
      imports: [SlspHideRemainingBalanceComponent],
      providers: [{ provide: TranslateService, useValue: translate }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspHideRemainingBalanceComponent);
  });

  it('should replace the closed fine label when the translation arrives', () => {
    const translation = new Subject<string>();
    translate.get.and.returnValue(translation);
    const result = { fineType: 'CLOSED', thirdLineLabel: '30.00 CHF' };
    fixture.componentRef.setInput('hostComponent', { result });
    fixture.detectChanges();

    expect(translate.get).toHaveBeenCalledWith('nui.additionalCodes.HFrUserFinesFees.fineFeeStatus.CLOSED');
    expect(result.thirdLineLabel).toBe('30.00 CHF');

    translation.next('Geschlossen');
    translation.complete();

    expect(result.thirdLineLabel).toBe('Geschlossen');
  });

  it('should leave the label of an open fine unchanged', () => {
    const result = { fineType: 'OPEN', thirdLineLabel: '30.00 CHF' };
    fixture.componentRef.setInput('hostComponent', { result });
    fixture.detectChanges();

    expect(translate.get).not.toHaveBeenCalled();
    expect(result.thirdLineLabel).toBe('30.00 CHF');
  });
});
