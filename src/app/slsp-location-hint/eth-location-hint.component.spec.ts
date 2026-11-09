import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { SlspLocationHintComponent } from './slsp-location-hint.component';
import { TranslateService } from '@ngx-translate/core';
import { SlspUtilsService } from '../services/slsp-utils.service';
import { Renderer2, ElementRef } from '@angular/core';
import { SafeHtml } from '@angular/platform-browser';
import { of, throwError } from 'rxjs';

describe('EthLocationHintComponent', () => {
  let component: SlspLocationHintComponent;
  let fixture: ComponentFixture<SlspLocationHintComponent>;
  let translateMock: jasmine.SpyObj<TranslateService>;
  let utilsMock: jasmine.SpyObj<SlspUtilsService>;
  let rendererMock: jasmine.SpyObj<Renderer2>;

  beforeEach(async () => {
    translateMock = jasmine.createSpyObj<TranslateService>('TranslateService', ['stream']);
    utilsMock = jasmine.createSpyObj<SlspUtilsService>('SlspUtilsService', ['sanitizeHtml']);
    rendererMock = jasmine.createSpyObj<Renderer2>('Renderer2', ['appendChild']);

    await TestBed.configureTestingModule({
      imports: [SlspLocationHintComponent],
      providers: [
        { provide: TranslateService, useValue: translateMock },
        { provide: SlspUtilsService, useValue: utilsMock },
        { provide: Renderer2, useValue: rendererMock }
      ]
    }).compileComponents();
    
    fixture = TestBed.createComponent(SlspLocationHintComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });


  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('does nothing when no library/sublocation is provided', () => {
    component.hostComponent = {};
    component.ngAfterViewInit();

    let emitted: SafeHtml | null | undefined;
    component.hint$.subscribe(value => (emitted = value));

    expect(emitted).toBeNull();
    expect(translateMock.stream).not.toHaveBeenCalled();
  });


  it('show a sanitized hint when library/sublocation and translation exists', fakeAsync(() => {
    component.hostComponent = {
      location: {
        libraryCode: 'E01',
        subLocationCode: 'AETH',
        ilsApiId: '123'
      }
    };

    translateMock.stream.and.returnValue(of('raw-hint'));
    utilsMock.sanitizeHtml.and.returnValue('safe-hint');

    component.ngAfterViewInit();

    let emitted: SafeHtml | null | undefined;
    component.hint$.subscribe(value => (emitted = value));
    tick(101);

    expect(emitted).toBe('safe-hint');
    expect(translateMock.stream).toHaveBeenCalledWith('slsp.locationHint.E01.AETH', { id: '123' });
  }));


  it('falls back to library translation when there is no sublocation translation in code tables', fakeAsync(() => {
    component.hostComponent = {
      location: {
        libraryCode: 'E33',
        subLocationCode: 'BLA',
        ilsApiId: '456'
      }
    };

    translateMock.stream.and.callFake((key: string) => {
      if (key === 'slsp.locationHint.E33.BLA') {
        return of('slsp.locationHint.E33.BLA');
      }
      if (key === 'slsp.locationHint.E33') {
        return of('hint-for-E33');
      }
      return of(null);
    });
    utilsMock.sanitizeHtml.and.returnValue('fallback-hint');

    component.ngAfterViewInit();

    let emitted: SafeHtml | null | undefined;
    component.hint$.subscribe(value => (emitted = value));
    tick();
    tick(101);

    expect(emitted).toBe('fallback-hint');
    expect(translateMock.stream).toHaveBeenCalledWith('slsp.locationHint.E33.BLA', { id: '456' });
    expect(translateMock.stream).toHaveBeenCalledWith('slsp.locationHint.E33', { id: '456' });
  }));


  it('moves the hint element into the holding info container', () => {
    const hintEl = document.createElement('div');
    const wrapper = document.createElement('div');
    const holding = document.createElement('div');
    holding.className = 'getit-holding-info';
    const ndeLocation = document.createElement('nde-location');
    ndeLocation.appendChild(holding);
    ndeLocation.appendChild(wrapper);
    wrapper.appendChild(hintEl);
    document.body.appendChild(ndeLocation);

    (component as any).shouldMoveHint = true;
    (component as any).renderer = rendererMock;
    component.locationHint = new ElementRef(hintEl);

    expect(rendererMock.appendChild).toHaveBeenCalledWith(holding, hintEl);

    document.body.removeChild(ndeLocation);
  });
});
