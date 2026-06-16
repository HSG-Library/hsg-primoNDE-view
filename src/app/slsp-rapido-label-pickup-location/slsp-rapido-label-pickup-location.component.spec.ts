import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspRapidoLabelPickupLocationComponent } from './slsp-rapido-label-pickup-location.component';

describe('SlspRapidoLabelPickupLocationComponent', () => {
  let component: SlspRapidoLabelPickupLocationComponent;
  let fixture: ComponentFixture<SlspRapidoLabelPickupLocationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspRapidoLabelPickupLocationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspRapidoLabelPickupLocationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
