import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspRenewItemTextComponent } from './slsp-renew-item-text.component';

describe('SlspRenewItemTextComponent', () => {
  let component: SlspRenewItemTextComponent;
  let fixture: ComponentFixture<SlspRenewItemTextComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspRenewItemTextComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspRenewItemTextComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    component.hostComponent = { result: { renewstatuses: { renewstatus: ['Renewal text'] } } };
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('places each renewal text in its own loan item', () => {
    const firstItemContainer = document.createElement('div');
    const firstLoanItem = document.createElement('nde-loan-item');
    const firstNotRenewableElement = document.createElement('div');
    firstNotRenewableElement.setAttribute('data-qa', 'loans-item-not-renewable');
    firstLoanItem.appendChild(firstNotRenewableElement);
    const firstHookWrapper = document.createElement('ng-component');
    firstHookWrapper.appendChild(fixture.nativeElement);
    firstItemContainer.append(firstLoanItem, firstHookWrapper);
    component.hostComponent = { result: { renewstatuses: { renewstatus: ['First renewal text'] } } };
    fixture.detectChanges();

    const secondFixture = TestBed.createComponent(SlspRenewItemTextComponent);
    const secondItemContainer = document.createElement('div');
    const secondLoanItem = document.createElement('nde-loan-item');
    const secondNotRenewableElement = document.createElement('div');
    secondNotRenewableElement.setAttribute('data-qa', 'loans-item-not-renewable');
    secondLoanItem.appendChild(secondNotRenewableElement);
    const secondHookWrapper = document.createElement('ng-component');
    secondHookWrapper.appendChild(secondFixture.nativeElement);
    secondItemContainer.append(secondLoanItem, secondHookWrapper);
    secondFixture.componentInstance.hostComponent = {
      result: { renewstatuses: { renewstatus: ['Second renewal text'] } }
    };
    secondFixture.detectChanges();

    expect(firstLoanItem.querySelector('.slsp-renew-text')?.textContent).toBe('First renewal text');
    expect(secondLoanItem.querySelector('.slsp-renew-text')?.textContent).toBe('Second renewal text');
    expect(firstLoanItem.querySelector('.slsp-renew-text')?.textContent).not.toBe('Second renewal text');
  });
});
