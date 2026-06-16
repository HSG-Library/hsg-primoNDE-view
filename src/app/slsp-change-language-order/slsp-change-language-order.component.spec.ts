import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspChangeLanguageOrderComponent } from './slsp-change-language-order.component';

describe('SlspChangeLanguageOrderComponent', () => {
  let component: SlspChangeLanguageOrderComponent;
  let fixture: ComponentFixture<SlspChangeLanguageOrderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspChangeLanguageOrderComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspChangeLanguageOrderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
