import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspRapidoLabelPodComponent } from './slsp-rapido-label-pod.component';

describe('SlspRapidoLabelPodComponent', () => {
  let component: SlspRapidoLabelPodComponent;
  let fixture: ComponentFixture<SlspRapidoLabelPodComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspRapidoLabelPodComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspRapidoLabelPodComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
