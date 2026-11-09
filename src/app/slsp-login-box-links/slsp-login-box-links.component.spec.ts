import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspLoginBoxLinksComponent } from './slsp-login-box-links.component';

describe('SlspLoginBoxLinksComponent', () => {
  let component: SlspLoginBoxLinksComponent;
  let fixture: ComponentFixture<SlspLoginBoxLinksComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspLoginBoxLinksComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspLoginBoxLinksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
