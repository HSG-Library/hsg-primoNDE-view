import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspRapidoFormMessageComponent } from './slsp-rapido-form-message.component';

describe('SlspRapidoFormMessageComponent', () => {
  let component: SlspRapidoFormMessageComponent;
  let fixture: ComponentFixture<SlspRapidoFormMessageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspRapidoFormMessageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspRapidoFormMessageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
