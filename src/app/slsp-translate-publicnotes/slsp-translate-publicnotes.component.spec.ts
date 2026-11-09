import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspTranslatePublicnotesComponent } from './slsp-translate-publicnotes.component';

describe('SlspTranslatePublicnotesComponent', () => {
  let component: SlspTranslatePublicnotesComponent;
  let fixture: ComponentFixture<SlspTranslatePublicnotesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspTranslatePublicnotesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspTranslatePublicnotesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
