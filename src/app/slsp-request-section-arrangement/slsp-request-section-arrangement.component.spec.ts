import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspRequestSectionArrangementComponent } from './slsp-request-section-arrangement.component';

describe('SlspRequestSectionArrangementComponent', () => {
  let component: SlspRequestSectionArrangementComponent;
  let fixture: ComponentFixture<SlspRequestSectionArrangementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspRequestSectionArrangementComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspRequestSectionArrangementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
