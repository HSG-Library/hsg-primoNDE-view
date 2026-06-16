import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspAdditionalHookComponent } from './slsp-additional-hook.component';

describe('SlspAdditionalHookComponent', () => {
  let component: SlspAdditionalHookComponent;
  let fixture: ComponentFixture<SlspAdditionalHookComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspAdditionalHookComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspAdditionalHookComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
