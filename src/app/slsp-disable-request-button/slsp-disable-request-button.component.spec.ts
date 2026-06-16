import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspDisableRequestButtonComponent } from './slsp-disable-request-button.component';

describe('SlspDisableRequestButtonComponent', () => {
  let component: SlspDisableRequestButtonComponent;
  let fixture: ComponentFixture<SlspDisableRequestButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspDisableRequestButtonComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspDisableRequestButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
