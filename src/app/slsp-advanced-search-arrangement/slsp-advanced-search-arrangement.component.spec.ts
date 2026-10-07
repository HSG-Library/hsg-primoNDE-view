import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspAdvancedSearchArrangementComponent } from './slsp-advanced-search-arrangement.component';

describe('SlspAdvancedSearchArrangementComponent', () => {
  let component: SlspAdvancedSearchArrangementComponent;
  let fixture: ComponentFixture<SlspAdvancedSearchArrangementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspAdvancedSearchArrangementComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspAdvancedSearchArrangementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
