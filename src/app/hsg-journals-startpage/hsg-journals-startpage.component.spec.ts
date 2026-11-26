import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';

import { HsgJournalsStartpageComponent } from './hsg-journals-startpage.component';

describe('HsgJournalsStartpageComponent', () => {
  let component: HsgJournalsStartpageComponent;
  let fixture: ComponentFixture<HsgJournalsStartpageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HsgJournalsStartpageComponent, TranslateModule.forRoot()],
    }).compileComponents();

    fixture = TestBed.createComponent(HsgJournalsStartpageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
