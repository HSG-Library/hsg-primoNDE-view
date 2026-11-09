import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspCancelRequestButtonComponent } from './slsp-cancel-request-button.component';

describe('SlspCancelRequestButtonComponent', () => {
  let component: SlspCancelRequestButtonComponent;
  let fixture: ComponentFixture<SlspCancelRequestButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspCancelRequestButtonComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspCancelRequestButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
