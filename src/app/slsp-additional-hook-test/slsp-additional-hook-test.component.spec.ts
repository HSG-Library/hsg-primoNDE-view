import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspAdditionalHookTestComponent } from './slsp-additional-hook-test.component';

describe('SlspAdditionalHookTestComponent', () => {
  let component: SlspAdditionalHookTestComponent;
  let fixture: ComponentFixture<SlspAdditionalHookTestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspAdditionalHookTestComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspAdditionalHookTestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
