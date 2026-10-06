/// <reference types="jasmine" />

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SlspLocationHintComponent } from './slsp-location-hint.component';
import { TranslateService } from '@ngx-translate/core';
import { SlspUtilsService } from '../services/slsp-utils.service';
import { of, throwError } from 'rxjs';

describe('SlspLocationHintComponent', () => {
  let component: SlspLocationHintComponent;
  let fixture: ComponentFixture<SlspLocationHintComponent>;
  let translateMock: jasmine.SpyObj<TranslateService>;
  let utilsMock: jasmine.SpyObj<SlspUtilsService>;

  beforeEach(async () => {
    translateMock = jasmine.createSpyObj<TranslateService>('TranslateService', ['stream']);
    utilsMock = jasmine.createSpyObj<SlspUtilsService>('SlspUtilsService', ['sanitizeHtml']);

    await TestBed.configureTestingModule({
      imports: [SlspLocationHintComponent],
      providers: [
        { provide: TranslateService, useValue: translateMock },
        { provide: SlspUtilsService, useValue: utilsMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SlspLocationHintComponent);
    component = fixture.componentInstance;
  });


  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });


  it('hint$ emits null when no location is provided', () => {
    component.hostComponent = {};
    component.ngAfterViewInit();

    let emitted: string | null | undefined;
    component.hint$.subscribe(value => (emitted = value));

    expect(emitted).toBeNull();
    expect(translateMock.stream).not.toHaveBeenCalled();
  });


  it('hint$ emits sanitized hint for a specific sublocation translation', () => {
    component.hostComponent = {
      location: { libraryCode: 'E06', subLocationCode: 'E06LI', ilsApiId: '12345' }
    };

    translateMock.stream.and.returnValue(of('raw hint'));
    utilsMock.sanitizeHtml.and.returnValue('safe hint');

    component.ngAfterViewInit();

    let emitted: string | null | undefined;
    component.hint$.subscribe(value => (emitted = value));

    expect(emitted).toBe('safe hint');
    expect(translateMock.stream).toHaveBeenCalledWith('slsp.locationHint.E06.E06LI', { id: '12345' });
    expect(utilsMock.sanitizeHtml).toHaveBeenCalledWith('raw hint');
  });


  it('hint$ falls back to library translation when no sublocation translation exists', () => {
    component.hostComponent = {
      location: { libraryCode: 'E33', subLocationCode: 'E33XYZ', ilsApiId: '99' }
    };

    translateMock.stream.and.callFake((key: string) => {
      if (key === 'slsp.locationHint.E33.E33XYZ') return of('slsp.locationHint.E33.E33XYZ');
      if (key === 'slsp.locationHint.E33') return of('library hint');
      return of(null);
    });
    utilsMock.sanitizeHtml.and.returnValue('library hint');

    component.ngAfterViewInit();

    let emitted: string | null | undefined;
    component.hint$.subscribe(value => (emitted = value));

    expect(emitted).toBe('library hint');
    expect(translateMock.stream).toHaveBeenCalledWith('slsp.locationHint.E33.E33XYZ', { id: '99' });
    expect(translateMock.stream).toHaveBeenCalledWith('slsp.locationHint.E33', { id: '99' });
  });


  it('hint$ emits nothing when neither sublocation nor library translation exists', () => {
    component.hostComponent = {
      location: { libraryCode: 'E99', subLocationCode: 'E99XX', ilsApiId: '0' }
    };

    translateMock.stream.and.callFake((key: string) => {
      if (key === 'slsp.locationHint.E99.E99XX') return of('slsp.locationHint.E99.E99XX');
      if (key === 'slsp.locationHint.E99') return of('slsp.locationHint.E99');
      return of(null);
    });
    utilsMock.sanitizeHtml.and.returnValue(null);

    component.ngAfterViewInit();

    let emitCount = 0;
    component.hint$.subscribe(() => emitCount++);

    // filter(!!hint) removes null values, so the observable should not emit
    expect(emitCount).toBe(0);
  });


  it('hint$ logs error via catchError in getLocationHint on translation error', () => {
    component.hostComponent = {
      location: { libraryCode: 'E01', subLocationCode: 'AETH', ilsApiId: '1' }
    };

    translateMock.stream.and.returnValue(throwError(() => new Error('translate error')));
    utilsMock.sanitizeHtml.and.returnValue(null);
    spyOn(console, 'error');

    component.ngAfterViewInit();

    let emitCount = 0;
    component.hint$.subscribe(() => emitCount++);

    // getLocationHint's catchError returns of(null), which is then filtered out by filter(!!hint)
    expect(console.error).toHaveBeenCalled();
    expect(emitCount).toBe(0);
  });


  it('sets libraryCode, subLocationCode and id from hostComponent.location', () => {
    component.hostComponent = {
      location: { libraryCode: 'E73', subLocationCode: 'E73BI', ilsApiId: '777' }
    };

    translateMock.stream.and.returnValue(of('hint'));
    utilsMock.sanitizeHtml.and.returnValue('hint');

    component.ngAfterViewInit();
    component.hint$.subscribe();

    expect(component.libraryCode).toBe('E73');
    expect(component.subLocationCode).toBe('E73BI');
    expect(component.id).toBe('777');
  });


  it('uses empty strings when location properties are absent', () => {
    component.hostComponent = { location: {} };

    translateMock.stream.and.returnValue(of('slsp.locationHint..'));
    utilsMock.sanitizeHtml.and.returnValue(null);

    component.ngAfterViewInit();
    component.hint$.subscribe();

    expect(component.libraryCode).toBe('');
    expect(component.subLocationCode).toBe('');
    expect(component.id).toBe('');
  });


  it('hint$ only takes the first emission (take(1))', () => {
    component.hostComponent = {
      location: { libraryCode: 'E76', subLocationCode: 'E76XX', ilsApiId: '2' }
    };

    const subject$ = of('first hint', 'second hint');
    translateMock.stream.and.returnValue(subject$);
    utilsMock.sanitizeHtml.and.callFake((v: string) => v);

    component.ngAfterViewInit();

    const emitted: (string | null)[] = [];
    component.hint$.subscribe(value => emitted.push(value));

    expect(emitted.length).toBe(1);
    expect(emitted[0]).toBe('first hint');
  });
});
