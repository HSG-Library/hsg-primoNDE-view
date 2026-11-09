/// <reference types="jasmine" />

import { EventEmitter } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SlspTopbarMessageComponent } from './slsp-topbar-message.component';
import { TranslateService } from '@ngx-translate/core';
import { SlspUtilsService } from '../services/slsp-utils.service';
import { Store } from '@ngrx/store';
import { of, throwError } from 'rxjs';

describe('SlspTopbarMessageComponent', () => {
  let translateMock: jasmine.SpyObj<TranslateService>;
  let utilsMock: jasmine.SpyObj<SlspUtilsService>;
  let storeMock: { selectSignal: jasmine.Spy };

  const VID = '41SLSP_HPH:Test_NDE';

  // message$ calls translate.stream() eagerly at class-field initialization,
  // so the spy must be configured BEFORE the component is created.
  // We therefore call TestBed.createComponent() inside each test.
  function createComponent(): { fixture: ComponentFixture<SlspTopbarMessageComponent>; component: SlspTopbarMessageComponent } {
    const fixture = TestBed.createComponent(SlspTopbarMessageComponent);
    return { fixture, component: fixture.componentInstance };
  }

  beforeEach(async () => {
    translateMock = jasmine.createSpyObj<TranslateService>(
      'TranslateService',
      ['stream', 'get'],
      {
        onLangChange: new EventEmitter(),
        onTranslationChange: new EventEmitter(),
        onDefaultLangChange: new EventEmitter(),
      }
    );
    utilsMock = jasmine.createSpyObj<SlspUtilsService>('SlspUtilsService', ['sanitizeHtml']);
    storeMock = {
      selectSignal: jasmine.createSpy('selectSignal').and.returnValue(() => ({ vid: VID }))
    };

    await TestBed.configureTestingModule({
      imports: [SlspTopbarMessageComponent],
      providers: [
        { provide: TranslateService, useValue: translateMock },
        { provide: SlspUtilsService, useValue: utilsMock },
        { provide: Store, useValue: storeMock }
      ]
    }).compileComponents();
  });


  it('should create', () => {
    translateMock.stream.and.callFake((key: string) => of(key));
    utilsMock.sanitizeHtml.and.returnValue(null);

    const { fixture, component } = createComponent();
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });


  it('message$ emits null when both messages are empty (NOT_DEFINED)', () => {
    translateMock.stream.and.returnValue(of(''));
    utilsMock.sanitizeHtml.and.returnValue(null);

    const { component } = createComponent();

    let emitted: any;
    component.message$.subscribe(value => (emitted = value));

    expect(emitted).toBeNull();
  });


  it('message$ emits null when both translations resolve to their untranslated keys', () => {
    translateMock.stream.and.callFake((key: string) => of(key));
    utilsMock.sanitizeHtml.and.returnValue(null);

    const { component } = createComponent();

    let emitted: any;
    component.message$.subscribe(value => (emitted = value));

    expect(emitted).toBeNull();
  });


  it('message$ emits nzMessage and null viewMessage when only NZ-wide message exists', () => {
    translateMock.stream.and.callFake((key: string) => {
      if (key === 'slsp.topbarMessage.message') return of('NZ-wide message');
      return of(`slsp.topbarMessage.message.${VID}`); // untranslated key = no translation
    });
    utilsMock.sanitizeHtml.and.callFake((v: string | null) =>
      v === 'NZ-wide message' ? '<p>NZ-wide message</p>' : null
    );

    const { component } = createComponent();

    let emitted: any;
    component.message$.subscribe(value => (emitted = value));

    expect(emitted).toEqual({ nzMessage: '<p>NZ-wide message</p>', viewMessage: null });
  });


  it('message$ emits null nzMessage and viewMessage when only view-specific message exists', () => {
    translateMock.stream.and.callFake((key: string) => {
      if (key === 'slsp.topbarMessage.message') return of('slsp.topbarMessage.message'); // untranslated
      return of('view-specific message');
    });
    utilsMock.sanitizeHtml.and.callFake((v: string | null) =>
      v === 'view-specific message' ? '<p>view-specific</p>' : null
    );

    const { component } = createComponent();

    let emitted: any;
    component.message$.subscribe(value => (emitted = value));

    expect(emitted).toEqual({ nzMessage: null, viewMessage: '<p>view-specific</p>' });
  });


  it('message$ emits both messages when NZ-wide and view-specific messages both exist', () => {
    translateMock.stream.and.callFake((key: string) => {
      if (key === 'slsp.topbarMessage.message') return of('NZ message');
      return of('View message');
    });
    utilsMock.sanitizeHtml.and.callFake((v: string | null) => v ? `<p>${v}</p>` : null);

    const { component } = createComponent();

    let emitted: any;
    component.message$.subscribe(value => (emitted = value));

    expect(emitted).toEqual({ nzMessage: '<p>NZ message</p>', viewMessage: '<p>View message</p>' });
  });


  it('message$ sanitizes both nzMessage and viewMessage', () => {
    translateMock.stream.and.callFake((key: string) => {
      if (key === 'slsp.topbarMessage.message') return of('<script>alert(1)</script>NZ message');
      return of('<img onerror="xss()">View message');
    });
    utilsMock.sanitizeHtml.and.returnValue('sanitized');

    const { component } = createComponent();
    component.message$.subscribe();

    expect(utilsMock.sanitizeHtml).toHaveBeenCalledWith('<script>alert(1)</script>NZ message');
    expect(utilsMock.sanitizeHtml).toHaveBeenCalledWith('<img onerror="xss()">View message');
  });


  it('message$ logs error and emits null on translation error', () => {
    translateMock.stream.and.returnValue(throwError(() => new Error('translate error')));
    spyOn(console, 'error');

    const { component } = createComponent();

    let emitted: any;
    component.message$.subscribe(value => (emitted = value));

    expect(console.error).toHaveBeenCalled();
    expect(emitted).toBeNull();
  });


  it('reads vid from the NgRx store config', () => {
    translateMock.stream.and.callFake((key: string) => of(key));
    utilsMock.sanitizeHtml.and.returnValue(null);

    const { fixture, component } = createComponent();
    fixture.detectChanges();

    expect(storeMock.selectSignal).toHaveBeenCalled();
    expect(component.vid).toBe(VID);
  });


  it('uses the vid to build the view-specific translation key', () => {
    translateMock.stream.and.callFake((key: string) => of(key));
    utilsMock.sanitizeHtml.and.returnValue(null);

    const { component } = createComponent();
    component.message$.subscribe();

    expect(translateMock.stream).toHaveBeenCalledWith(`slsp.topbarMessage.message.${VID}`);
  });


  it('vid defaults to empty string when store config is null', () => {
    storeMock.selectSignal.and.returnValue(() => null);
    translateMock.stream.and.callFake((key: string) => of(key));
    utilsMock.sanitizeHtml.and.returnValue(null);

    const { component } = createComponent();

    expect(component.vid).toBe('');
    expect(translateMock.stream).toHaveBeenCalledWith('slsp.topbarMessage.message.');
  });


  describe('DOM / ARIA', () => {
    it('renders the section with role="status" when a message exists', () => {
      translateMock.stream.and.callFake((key: string) => {
        if (key === 'slsp.topbarMessage.message') return of('Hello');
        return of(key); // view-specific untranslated
      });
      translateMock.get.and.callFake((key: string) => of(key));
      utilsMock.sanitizeHtml.and.callFake((v: string | null) => v ? `<p>${v}</p>` : null);

      const { fixture } = createComponent();
      fixture.detectChanges();

      const section: HTMLElement = fixture.nativeElement.querySelector('section');
      expect(section).toBeTruthy();
      expect(section.getAttribute('role')).toBe('alert');
    });

    it('renders aria-labelledby pointing to the heading id', () => {
      translateMock.stream.and.callFake((key: string) => {
        if (key === 'slsp.topbarMessage.message') return of('Hello');
        return of(key);
      });
      translateMock.get.and.callFake((key: string) => of(key));
      utilsMock.sanitizeHtml.and.callFake((v: string | null) => v ? `<p>${v}</p>` : null);

      const { fixture } = createComponent();
      fixture.detectChanges();

      const section: HTMLElement = fixture.nativeElement.querySelector('section');
      const headingId = section.getAttribute('aria-labelledby');
      expect(headingId).toBeTruthy();
      const heading = fixture.nativeElement.querySelector(`#${headingId}`);
      expect(heading).toBeTruthy();
    });

    it('does not render the section when message$ emits null', () => {
      translateMock.stream.and.callFake((key: string) => of(key));
      utilsMock.sanitizeHtml.and.returnValue(null);

      const { fixture } = createComponent();
      fixture.detectChanges();

      const section = fixture.nativeElement.querySelector('section');
      expect(section).toBeNull();
    });

    it('renders sanitized nzMessage HTML inside the container', () => {
      translateMock.stream.and.callFake((key: string) => {
        if (key === 'slsp.topbarMessage.message') return of('NZ message');
        return of(key);
      });
      translateMock.get.and.callFake((key: string) => of(key));
      utilsMock.sanitizeHtml.and.callFake((v: string | null) => v ? `<p>${v}</p>` : null);

      const { fixture } = createComponent();
      fixture.detectChanges();

      const containers: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.slsp-topbar-message-container');
      expect(containers.length).toBe(1);
      expect(containers[0].innerHTML).toContain('NZ message');
    });

    it('renders two containers when both nzMessage and viewMessage exist', () => {
      translateMock.stream.and.callFake((key: string) => {
        if (key === 'slsp.topbarMessage.message') return of('NZ message');
        return of('View message');
      });
      translateMock.get.and.callFake((key: string) => of(key));
      utilsMock.sanitizeHtml.and.callFake((v: string | null) => v ? `<p>${v}</p>` : null);

      const { fixture } = createComponent();
      fixture.detectChanges();

      const containers: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.slsp-topbar-message-container');
      expect(containers.length).toBe(2);
    });
  });
});


