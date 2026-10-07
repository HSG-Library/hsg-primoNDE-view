import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspRefineJournalRequestComponent } from './slsp-refine-journal-request.component';

describe('SlspRefineJournalRequestComponent', () => {
  let component: SlspRefineJournalRequestComponent;
  let fixture: ComponentFixture<SlspRefineJournalRequestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspRefineJournalRequestComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspRefineJournalRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});