/// <reference types="jasmine" />

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SlspLocationLinkComponent } from './slsp-location-link.component';
import { TranslateService } from '@ngx-translate/core';
import { SlspUtilsService } from '../services/slsp-utils.service';
import { SafeHtml } from '@angular/platform-browser';
import { of, throwError } from 'rxjs';

describe('SlspLocationLinkComponent', () => {
  let component: SlspLocationLinkComponent;
  let fixture: ComponentFixture<SlspLocationLinkComponent>;
  let translateMock: jasmine.SpyObj<TranslateService>;
  let utilsMock: jasmine.SpyObj<SlspUtilsService>;

  beforeEach(async () => {
    translateMock = jasmine.createSpyObj<TranslateService>('TranslateService', ['stream', 'get']);
    utilsMock = jasmine.createSpyObj<SlspUtilsService>('SlspUtilsService', ['sanitizeHtml']);

    translateMock.get.and.returnValue(of('(opens in a new window)'));

    await TestBed.configureTestingModule({
      imports: [SlspLocationLinkComponent],
      providers: [
        { provide: TranslateService, useValue: translateMock },
        { provide: SlspUtilsService, useValue: utilsMock }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspLocationLinkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('does nothing when no location is provided', () => {
    component.hostComponent = {};

    component.link$.subscribe();

    expect(translateMock.stream).not.toHaveBeenCalled();
  });


  it('show a sanitized link when translation exists for library / sublocation', () => {
    component.hostComponent = {
      location: {
        libraryCode: 'E01',
        subLocationCode: 'AETH',
        mainLocation: 'ETH Main'
      }
    };

    translateMock.stream.and.returnValue(of('raw-link'));
    utilsMock.sanitizeHtml.and.returnValue('safe-link');

    let emitted: SafeHtml | null | undefined;
    component.link$.subscribe((value: SafeHtml | null) => (emitted = value));

    expect(emitted).toBe('safe-link');
    expect(translateMock.stream).toHaveBeenCalledWith('slsp.locationLink.E01.AETH');
    expect(translateMock.get).toHaveBeenCalledWith('nui.aria.newWindow');
  });


  it('extends aria-label for links opening in a new window', () => {
    component.hostComponent = {
      location: {
        libraryCode: 'E01',
        subLocationCode: 'AETH',
        mainLocation: 'ETH Main'
      }
    };

    translateMock.stream.and.returnValue(of('<a href="https://example.org" target="_blank">Library</a>'));
    translateMock.get.and.returnValue(of('(opens in a new window)'));
    utilsMock.sanitizeHtml.and.callFake((value: string) => value);

    let emitted: SafeHtml | null | undefined;
    component.link$.subscribe((value: SafeHtml | null) => (emitted = value));

    expect(emitted as string).toContain('aria-label="Library (opens in a new window)"');
  });


  it('falls back to library translation when there is no sublocation translation in code tables', () => {
    component.hostComponent = {
      location: {
        libraryCode: 'E33',
        subLocationCode: 'E33XYZ',
        mainLocation: 'Chemie'
      }
    };

    translateMock.stream.and.callFake((key: string) => {
      if (key === 'slsp.locationLink.E33.E33XYZ') {
        return of('slsp.locationLink.E33.E33XYZ');
      }
      if (key === 'slsp.locationLink.E33') {
        return of('E33-link');
      }
      return of(null);
    });
    utilsMock.sanitizeHtml.and.returnValue('E33-link');

    let emitted: SafeHtml | null | undefined;
    component.link$.subscribe((value: SafeHtml | null) => (emitted = value));

    expect(emitted).toBe('E33-link');
    expect(translateMock.stream).toHaveBeenCalledWith('slsp.locationLink.E33.E33XYZ');
    expect(translateMock.stream).toHaveBeenCalledWith('slsp.locationLink.E33');
  });


  it('falls back to slsp registry when there is no sublocation and no location translation in code tables', () => {
    component.hostComponent = {
      location: {
        libraryCode: 'E99',
        subLocationCode: 'E99XX',
        mainLocation: 'XYZ-Bibliothek'
      }
    };

    translateMock.stream.and.callFake((key: string, params?: Record<string, string>) => {
      if (key === 'slsp.locationLink.E99.E99XX') {
        return of('slsp.locationLink.E99.E99XX');
      }
      if (key === 'slsp.locationLink.E99') {
        return of('slsp.locationLink.E99');
      }
      if (key === 'slsp.locationLink.default') {
        return of(`<a href="https://registration.slsp.ch/libraries?search=E99" target="_blank">XYZ-Bibliothek</a>`);
      }
      return of(null);
    });
    utilsMock.sanitizeHtml.and.callFake((value: string) => value);

    let emitted: SafeHtml | null | undefined;
    component.link$.subscribe((value: SafeHtml | null) => (emitted = value));

    expect(emitted).toBe('<a href="https://registration.slsp.ch/libraries?search=E99" target="_blank" aria-label="XYZ-Bibliothek (opens in a new window)">XYZ-Bibliothek</a>');
    expect(translateMock.stream).toHaveBeenCalledWith('slsp.locationLink.default', {
      code: 'E99',
      libraryName: 'XYZ-Bibliothek'
    });
  });


  it('logs translation errors and emits nothing', () => {
    component.hostComponent = {
      location: {
        libraryCode: 'E06',
        subLocationCode: 'E06LI',
        mainLocation: 'Literatur'
      }
    };

    translateMock.stream.and.returnValue(throwError(() => new Error('boom')));
    utilsMock.sanitizeHtml.and.callFake((value: string) => value);

    spyOn(console, 'error');

    component.link$.subscribe();

    expect(console.error).toHaveBeenCalled();
  });


  it('emits nothing when sanitizeHtml returns null', () => {
    component.hostComponent = {
      location: {
        libraryCode: 'E01',
        subLocationCode: 'AETH',
        mainLocation: 'ETH Archiv'
      }
    };

    translateMock.stream.and.returnValue(of('raw-link'));
    utilsMock.sanitizeHtml.and.returnValue(null);

    let emitCount = 0;
    component.link$.subscribe(() => emitCount++);

    // filter(!!text) removes null, so the observable should not emit
    expect(emitCount).toBe(0);
  });


  it('uses empty strings for missing libraryCode and subLocationCode', () => {
    component.hostComponent = {
      location: { mainLocation: 'Unknown Library' }
    };

    translateMock.stream.and.callFake((key: string) => {
      if (key === 'slsp.locationLink..') return of('slsp.locationLink..');
      if (key === 'slsp.locationLink.') return of('slsp.locationLink.');
      if (key === 'slsp.locationLink.default') {
        return of('<a href="https://registration.slsp.ch" target="_blank">Unknown Library</a>');
      }
      return of(null);
    });
    utilsMock.sanitizeHtml.and.callFake((value: string) => value);

    component.link$.subscribe();

    expect(component.libraryCode).toBe('');
    expect(component.subLocationCode).toBe('');
    expect(component.mainLocation).toBe('Unknown Library');
  });


  it('does not extend aria-label for links not opening in a new window', () => {
    component.hostComponent = {
      location: {
        libraryCode: 'E01',
        subLocationCode: 'AETH',
        mainLocation: 'ETH Main'
      }
    };

    translateMock.stream.and.returnValue(of('<a href="https://example.org">Library</a>'));
    translateMock.get.and.returnValue(of('(opens in a new window)'));
    utilsMock.sanitizeHtml.and.callFake((value: string) => value);

    let emitted: string | null | undefined;
    component.link$.subscribe((value) => (emitted = value as string));

    expect(emitted as string).not.toContain('aria-label');
  });
});
