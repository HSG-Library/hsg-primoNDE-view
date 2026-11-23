import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import {
  HSG_POC_PLACEHOLDER_ID,
  HsgLandingPlaceholderPocComponent,
} from './hsg-landing-placeholder-poc.component';

describe('HsgLandingPlaceholderPocComponent', () => {
  let placeholder: HTMLDivElement;

  beforeEach(() => {
    placeholder = document.createElement('div');
    placeholder.id = HSG_POC_PLACEHOLDER_ID;
    document.body.appendChild(placeholder);
  });

  afterEach(() => placeholder.remove());

  function createComponent(): ComponentFixture<HsgLandingPlaceholderPocComponent> {
    TestBed.configureTestingModule({
      imports: [HsgLandingPlaceholderPocComponent, TranslateModule.forRoot()],
    });
    const fixture = TestBed.createComponent(HsgLandingPlaceholderPocComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('moves its host element into the placeholder', async () => {
    const fixture = createComponent();
    await fixture.whenStable();
    expect(fixture.nativeElement.parentElement).toBe(placeholder);
  });

  it('moves into a placeholder that appears later', async () => {
    placeholder.remove();
    const fixture = createComponent();
    await fixture.whenStable();
    document.body.appendChild(placeholder);
    await new Promise((resolve) => setTimeout(resolve));
    expect(fixture.nativeElement.parentElement).toBe(placeholder);
  });

  it('counts button clicks', () => {
    const fixture = createComponent();
    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');
    button.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('p').textContent).toContain('1');
  });
});
