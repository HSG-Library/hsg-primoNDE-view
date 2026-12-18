import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspHidePurchaseRequestComponent } from './slsp-hide-purchase-request.component';

describe('SlspHidePurchaseRequestComponent', () => {
  let component: SlspHidePurchaseRequestComponent;
  let fixture: ComponentFixture<SlspHidePurchaseRequestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspHidePurchaseRequestComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspHidePurchaseRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
