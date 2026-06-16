import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspCollapseElectronicRelatedComponent } from './slsp-collapse-electronic-related.component';

describe('SlspCollapseElectronicRelatedComponent', () => {
  let component: SlspCollapseElectronicRelatedComponent;
  let fixture: ComponentFixture<SlspCollapseElectronicRelatedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspCollapseElectronicRelatedComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspCollapseElectronicRelatedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
