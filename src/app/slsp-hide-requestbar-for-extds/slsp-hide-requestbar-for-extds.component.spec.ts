import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspHideRequestbarForExtdsComponent } from './slsp-hide-requestbar-for-extds.component';

describe('SlspHideRequestbarForExtdsComponent', () => {
  let component: SlspHideRequestbarForExtdsComponent;
  let fixture: ComponentFixture<SlspHideRequestbarForExtdsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspHideRequestbarForExtdsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspHideRequestbarForExtdsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
