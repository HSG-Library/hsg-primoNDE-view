import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { SlspUtilsService } from '../services/slsp-utils.service';

import { checkAvailabilityTranslationKey, SlspChangeAvailabilityLineComponent } from './slsp-change-availability-line.component';

describe('SlspChangeAvailabilityLineComponent', () => {
  let component: SlspChangeAvailabilityLineComponent;
  let fixture: ComponentFixture<SlspChangeAvailabilityLineComponent>;
  let storeMock: jasmine.SpyObj<Store>;
  let translateMock: jasmine.SpyObj<TranslateService>;
  let slspUtilsServiceMock: jasmine.SpyObj<SlspUtilsService>;

  beforeEach(async () => {
    storeMock = jasmine.createSpyObj<Store>('Store', ['select']);
    storeMock.select.and.returnValue(of(null));

    translateMock = jasmine.createSpyObj<TranslateService>('TranslateService', ['stream'], {
      onLangChange: of(null) as any
    });
    translateMock.stream.and.returnValue(of(''));

    slspUtilsServiceMock = jasmine.createSpyObj<SlspUtilsService>('SlspUtilsService', ['sanitizeHtml']);
    slspUtilsServiceMock.sanitizeHtml.and.callFake((value: string | null) => value);

    await TestBed.configureTestingModule({
      imports: [SlspChangeAvailabilityLineComponent],
      providers: [
        { provide: Store, useValue: storeMock },
        { provide: TranslateService, useValue: translateMock },
        { provide: SlspUtilsService, useValue: slspUtilsServiceMock }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspChangeAvailabilityLineComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should resolve print translation key for Alma-P institution availability', () => {
    expect(checkAvailabilityTranslationKey({
      availability: ['no_inventory'],
      deliveryCategory: ['Alma-P'],
      almaInstitutionsList: [
        { availabilityStatus: 'available_in_institution' }
      ]
    })).toBe('slsp.changeAvailability.otherInstitution.print');
  });

  it('should resolve online translation key for Alma-P online availability', () => {
    expect(checkAvailabilityTranslationKey({
      availability: ['no_inventory'],
      deliveryCategory: ['Alma-P'],
      almaInstitutionsList: [
        { availabilityStatus: 'available_online' }
      ]
    })).toBe('slsp.changeAvailability.otherInstitution.online');
  });

  it('should resolve both translation key when print and online are both present', () => {
    expect(checkAvailabilityTranslationKey({
      availability: ['no_inventory'],
      deliveryCategory: ['Alma-P'],
      almaInstitutionsList: [
        { availabilityStatus: 'available_in_institution' },
        { availabilityStatus: 'available_online' }
      ]
    })).toBe('slsp.changeAvailability.otherInstitution.printAndOnline');
  });

  it('should return null when the record does not match the target conditions', () => {
    expect(checkAvailabilityTranslationKey({
      availability: ['available'],
      deliveryCategory: ['Alma-P'],
      almaInstitutionsList: [
        { availabilityStatus: 'available_online' }
      ]
    })).toBeNull();
  });

  it('should return null when no delivery object is provided', () => {
    expect(checkAvailabilityTranslationKey()).toBeNull();
  });

  it('should sanitize and write availability text when element exists', () => {
    const hostElement = document.createElement('div');
    hostElement.innerHTML = '<button class="mdc-button"><span class="mdc-button__label"><span>Original</span></span></button>';
    const existingObserver = jasmine.createSpyObj<MutationObserver>('MutationObserver', ['disconnect']);

    Object.defineProperty(component as object, 'el', {
      value: { nativeElement: { parentElement: { parentElement: hostElement } } }
    });
    (component as any).mutationObserver = existingObserver;

    slspUtilsServiceMock.sanitizeHtml.and.returnValue('SAFE_TEXT');

    (component as any).updateAvailabilityCodeText('<strong>unsafe</strong>');

    const target = hostElement.querySelector('.mdc-button__label > span') as HTMLElement;
    const button = hostElement.querySelector('button.mdc-button') as HTMLButtonElement;
    expect(slspUtilsServiceMock.sanitizeHtml).toHaveBeenCalledWith('<strong>unsafe</strong>');
    expect(target.innerHTML).toBe('SAFE_TEXT');
    expect(button.getAttribute('aria-label')).toBe('SAFE_TEXT');
    expect(existingObserver.disconnect).toHaveBeenCalled();
    expect((component as any).mutationObserver).toBeNull();
  });

  it('should derive a readable aria-label from sanitized html', () => {
    const button = document.createElement('button');
    button.className = 'mdc-button';

    const labelWrapper = document.createElement('span');
    labelWrapper.className = 'mdc-button__label';

    const labelElement = document.createElement('span');
    labelWrapper.appendChild(labelElement);
    button.appendChild(labelWrapper);

    (component as any).updateButtonAriaLabel(
      labelElement,
      '<div>Available<br>online</div><p>ETH Library</p>'
    );

    expect(button.getAttribute('aria-label')).toBe('Available online ETH Library');
  });

  it('should pass sanitized text to observer when element does not exist yet', () => {
    const hostElement = document.createElement('div');

    Object.defineProperty(component as object, 'el', {
      value: { nativeElement: { parentElement: { parentElement: hostElement } } }
    });
    slspUtilsServiceMock.sanitizeHtml.and.returnValue('SAFE_TEXT');

    const observeForElementSpy = spyOn<any>(component, 'observeForElement');

    (component as any).updateAvailabilityCodeText('<img src=x onerror=alert(1)>');

    expect(slspUtilsServiceMock.sanitizeHtml).toHaveBeenCalledWith('<img src=x onerror=alert(1)>');
    expect(observeForElementSpy).toHaveBeenCalledWith(hostElement, '.mdc-button__label > span', 'SAFE_TEXT');
  });

  it('should clear mutation observer on destroy', () => {
    const observer = jasmine.createSpyObj<MutationObserver>('MutationObserver', ['disconnect']);
    (component as any).mutationObserver = observer;

    component.ngOnDestroy();

    expect(observer.disconnect).toHaveBeenCalled();
    expect((component as any).mutationObserver).toBeNull();
  });
});