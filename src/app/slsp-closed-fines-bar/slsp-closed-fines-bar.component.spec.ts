import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspClosedFinesBarComponent } from './slsp-closed-fines-bar.component';


describe('SlspClosedFinesBarComponent', () => {
  let component: SlspClosedFinesBarComponent;
  let fixture: ComponentFixture<SlspClosedFinesBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspClosedFinesBarComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspClosedFinesBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
