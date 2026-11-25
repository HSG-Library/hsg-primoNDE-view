import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HsgJournalsStartpageComponent } from './hsg-journals-startpage.component';

describe('HsgJournalsStartpageComponent', () => {
  let component: HsgJournalsStartpageComponent;
  let fixture: ComponentFixture<HsgJournalsStartpageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HsgJournalsStartpageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HsgJournalsStartpageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
