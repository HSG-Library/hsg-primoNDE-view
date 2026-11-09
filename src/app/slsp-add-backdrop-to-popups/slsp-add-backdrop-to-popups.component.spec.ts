import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspAddBackdropToPopupsComponent } from './slsp-add-backdrop-to-popups.component';

describe('SlspAddBackdropToPopupsComponent', () => {
  let component: SlspAddBackdropToPopupsComponent;
  let fixture: ComponentFixture<SlspAddBackdropToPopupsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspAddBackdropToPopupsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspAddBackdropToPopupsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
