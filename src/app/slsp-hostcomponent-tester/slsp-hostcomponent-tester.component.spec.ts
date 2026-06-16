import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspHostcomponentTesterComponent } from './slsp-hostcomponent-tester.component';

describe('SlspHostcomponentTesterComponent', () => {
  let component: SlspHostcomponentTesterComponent;
  let fixture: ComponentFixture<SlspHostcomponentTesterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspHostcomponentTesterComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspHostcomponentTesterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
