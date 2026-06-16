import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspWhiteLibraryLogoComponent } from './slsp-white-library-logo.component';

describe('SlspWhiteLibraryLogoComponent', () => {
  let component: SlspWhiteLibraryLogoComponent;
  let fixture: ComponentFixture<SlspWhiteLibraryLogoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspWhiteLibraryLogoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspWhiteLibraryLogoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
