import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspEditPersonalDetailsComponent } from './slsp-edit-personal-details.component';

describe('SlspEditPersonalDetailsComponent', () => {
  let component: SlspEditPersonalDetailsComponent;
  let fixture: ComponentFixture<SlspEditPersonalDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspEditPersonalDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspEditPersonalDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
