import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { SlspFeesLinkComponent } from './slsp-fees-link.component';

describe('SlspFeesLinkComponent', () => {
  let fixture: ComponentFixture<SlspFeesLinkComponent>;
  let requestForm: HTMLElement;

  beforeEach(async () => {
    const translations: Record<string, Observable<string>> = {
      'slsp.fees-link.url': of('https://example.org/fees'),
      'slsp.fees-link.linktext': of('Fees information'),
      'slsp.fees-link.text': of('Contact your library for details.'),
      'nui.aria.newWindow': of('(opens in a new window)')
    };
    const translate = jasmine.createSpyObj<TranslateService>('TranslateService', ['stream']);
    translate.stream.and.callFake((key: string) => translations[key] ?? of(key));

    await TestBed.configureTestingModule({
      imports: [SlspFeesLinkComponent],
      providers: [{ provide: TranslateService, useValue: translate }]
    }).compileComponents();

    requestForm = document.createElement('nde-base-request-form');
    document.body.appendChild(requestForm);
    fixture = TestBed.createComponent(SlspFeesLinkComponent);
    requestForm.appendChild(fixture.nativeElement);
  });

  afterEach(() => {
    fixture.destroy();
    requestForm.remove();
  });

  function addDialogContent(): HTMLElement {
    const form = document.createElement('form');
    const content = document.createElement('mat-dialog-content');
    form.appendChild(content);
    requestForm.prepend(form);
    return content;
  }

  function setFormType(formType: string): void {
    fixture.componentRef.setInput('hostComponent', { formType });
    fixture.detectChanges();
  }

  ['AlmaDigitization', 'AlmaDigitizationOther', 'AlmaItemDigitization'].forEach(formType => {
    it(`renders and positions the fees link for ${formType}`, () => {
      const content = addDialogContent();
      setFormType(formType);

      const feesLink = content.nextElementSibling;
      expect(feesLink?.classList.contains('slsp-form-fees-link-digitization')).toBeTrue();
      expect(feesLink?.classList.contains('slsp-form-fees-link-ill')).toBeFalse();
    });
  });

  it('renders the ILL link with translated text and accessible new-window information', () => {
    const content = addDialogContent();
    setFormType('BlankIllRequest');

    const feesLink = content.nextElementSibling;
    const link = feesLink?.querySelector('a');
    const icon = feesLink?.querySelector('svg');
    expect(feesLink?.classList.contains('slsp-form-fees-link-ill')).toBeTrue();
    expect(feesLink?.classList.contains('slsp-form-fees-link-digitization')).toBeFalse();
    expect(link?.getAttribute('href')).toBe('https://example.org/fees');
    expect(link?.textContent?.trim()).toBe('Fees information');
    expect(link?.getAttribute('aria-label')).toBe('Fees information (opens in a new window)');
    expect(link?.getAttribute('target')).toBe('_blank');
    expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
    expect(icon?.getAttribute('aria-hidden')).toBe('true');
    expect(icon?.getAttribute('focusable')).toBe('false');
    expect(feesLink?.textContent).toContain('Contact your library for details.');
  });

  it('does not render a link for an unsupported form type', () => {
    addDialogContent();
    setFormType('AlmaLoan');

    expect(requestForm.querySelector('.slsp-form-fees-link')).toBeNull();
  });

  it('updates the link styling when the supported form type changes and removes it when unsupported', () => {
    const content = addDialogContent();
    setFormType('BlankIllRequest');
    setFormType('AlmaDigitization');

    expect(content.nextElementSibling?.classList.contains('slsp-form-fees-link-digitization')).toBeTrue();
    expect(content.nextElementSibling?.classList.contains('slsp-form-fees-link-ill')).toBeFalse();

    setFormType('AlmaLoan');
    expect(requestForm.querySelector('.slsp-form-fees-link')).toBeNull();
  });

  it('renders when a supported form type arrives after view initialization', async () => {
    const content = addDialogContent();
    fixture.detectChanges();
    setFormType('BlankIllRequest');
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(content.nextElementSibling?.classList.contains('slsp-form-fees-link-ill')).toBeTrue();
  });

  it('waits for dialog content, moves the link, and disconnects the observer', async () => {
    const disconnect = spyOn(MutationObserver.prototype, 'disconnect').and.callThrough();
    setFormType('BlankIllRequest');

    expect(fixture.nativeElement.querySelector('.slsp-form-fees-link')).not.toBeNull();
    expect(disconnect).not.toHaveBeenCalled();

    const content = addDialogContent();
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(content.nextElementSibling?.classList.contains('slsp-form-fees-link-ill')).toBeTrue();
    expect(disconnect).toHaveBeenCalledTimes(1);
  });

  it('disconnects the observer when the form type becomes unsupported', async () => {
    const disconnect = spyOn(MutationObserver.prototype, 'disconnect').and.callThrough();
    setFormType('BlankIllRequest');
    setFormType('AlmaLoan');
    expect(disconnect).toHaveBeenCalledTimes(1);

    addDialogContent();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(requestForm.querySelector('.slsp-form-fees-link')).toBeNull();
  });

  it('disconnects the observer when the component is destroyed', async () => {
    const disconnect = spyOn(MutationObserver.prototype, 'disconnect').and.callThrough();
    setFormType('BlankIllRequest');
    fixture.destroy();
    expect(disconnect).toHaveBeenCalledTimes(1);

    const content = addDialogContent();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(content.nextElementSibling).toBeNull();
  });

  it('does not fail when the request form is absent', () => {
    requestForm.remove();
    expect(() => setFormType('BlankIllRequest')).not.toThrow();
    expect(fixture.nativeElement.querySelector('.slsp-form-fees-link')).not.toBeNull();
  });
});