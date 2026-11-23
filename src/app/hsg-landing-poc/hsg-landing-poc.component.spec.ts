import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { HsgLandingPocComponent } from './hsg-landing-poc.component';

describe('HsgLandingPocComponent', () => {
  let fixture: ComponentFixture<HsgLandingPocComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HsgLandingPocComponent, TranslateModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(HsgLandingPocComponent);
    fixture.detectChanges();
  });

  it('counts button clicks', () => {
    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');
    button.click();
    button.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('p').textContent).toContain('2');
  });
});
