import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspRapidoJournalRequestFormFieldsComponent } from './slsp-rapido-journal-request-form-fields.component';

describe('SlspRapidoJournalRequestFormFieldsComponent', () => {
  let component: SlspRapidoJournalRequestFormFieldsComponent;
  let fixture: ComponentFixture<SlspRapidoJournalRequestFormFieldsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspRapidoJournalRequestFormFieldsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspRapidoJournalRequestFormFieldsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});