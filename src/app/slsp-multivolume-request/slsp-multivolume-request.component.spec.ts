import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspMultivolumeRequestComponent } from './slsp-multivolume-request.component';

describe('SlspMultivolumeRequestComponent', () => {
  let component: SlspMultivolumeRequestComponent;
  let fixture: ComponentFixture<SlspMultivolumeRequestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspMultivolumeRequestComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspMultivolumeRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
