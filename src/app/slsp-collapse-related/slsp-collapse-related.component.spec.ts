import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspCollapseRelatedComponent } from './slsp-collapse-related.component';

describe('SlspCollapseRelatedComponent', () => {
  let component: SlspCollapseRelatedComponent;
  let fixture: ComponentFixture<SlspCollapseRelatedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspCollapseRelatedComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspCollapseRelatedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
