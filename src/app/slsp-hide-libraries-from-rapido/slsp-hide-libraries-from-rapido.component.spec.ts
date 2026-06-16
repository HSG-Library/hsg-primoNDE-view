import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspHideLibrariesFromRapidoComponent } from './slsp-hide-libraries-from-rapido.component';

describe('SlspHideLibrariesFromRapidoComponent', () => {
  let component: SlspHideLibrariesFromRapidoComponent;
  let fixture: ComponentFixture<SlspHideLibrariesFromRapidoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspHideLibrariesFromRapidoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspHideLibrariesFromRapidoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
