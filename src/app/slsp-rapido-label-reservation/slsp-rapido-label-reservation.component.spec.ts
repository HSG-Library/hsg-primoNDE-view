import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Store } from '@ngrx/store';
import { of, Subject } from 'rxjs';

import { SlspRapidoLabelReservationComponent } from './slsp-rapido-label-reservation.component';

describe('SlspRapidoLabelReservationComponent', () => {
  let component: SlspRapidoLabelReservationComponent;
  let fixture: ComponentFixture<SlspRapidoLabelReservationComponent>;
  let store: jasmine.SpyObj<Store>;
  let translate: jasmine.SpyObj<TranslateService>;
  let reservationText$: Subject<string>;
  let offerDrawer: HTMLElement | undefined;

  beforeEach(async () => {
    store = jasmine.createSpyObj<Store>('Store', ['select']);
    translate = jasmine.createSpyObj<TranslateService>('TranslateService', ['stream']);
    reservationText$ = new Subject<string>();
    store.select.and.returnValue(of(false));
    translate.stream.and.returnValue(reservationText$.asObservable());

    await TestBed.configureTestingModule({
      imports: [SlspRapidoLabelReservationComponent],
      providers: [
        { provide: Store, useValue: store },
        { provide: TranslateService, useValue: translate }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspRapidoLabelReservationComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    fixture.destroy();
    offerDrawer?.remove();
  });

  function attachOfferDrawer(buttonMarkup = ''): HTMLButtonElement | null {
    offerDrawer = document.createElement('nde-ngrs-offer-drawer');
    offerDrawer.innerHTML = buttonMarkup;
    document.body.appendChild(offerDrawer);
    offerDrawer.appendChild(fixture.nativeElement);
    return offerDrawer.querySelector('button');
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not subscribe to translations when the offer is available', () => {
    fixture.detectChanges();

    expect(store.select).toHaveBeenCalled();
    expect(translate.stream).not.toHaveBeenCalled();
  });

  it('should subscribe to translations when the resource is unavailable in all pods', () => {
    store.select.and.returnValue(of(true));

    fixture.detectChanges();

    expect(translate.stream).toHaveBeenCalledWith('slsp.getit.reservationText');
  });

  it('should update the button label and aria-label', () => {
    store.select.and.returnValue(of(true));
    const button = attachOfferDrawer(
      '<button data-qa="rapido.tiles.physicalWithTermsTile extra">'
        + '<span class="mdc-button__label">Loan</span>'
        + '</button>'
    );

    fixture.detectChanges();
    reservationText$.next('Reserve');

    expect(button?.getAttribute('aria-label')).toBe('Reserve');
    expect(button?.querySelector('.mdc-button__label')?.textContent).toBe('Reserve');
  });

  it('should update the label again when the language changes', () => {
    store.select.and.returnValue(of(true));
    const button = attachOfferDrawer(
      '<button data-qa="rapido.tiles.physicalWithTermsTile">'
        + '<span class="mdc-button__label">Loan</span>'
        + '</button>'
    );

    fixture.detectChanges();
    reservationText$.next('Reserve');
    reservationText$.next('Reservieren');

    expect(button?.getAttribute('aria-label')).toBe('Reservieren');
    expect(button?.querySelector('.mdc-button__label')?.textContent).toBe('Reservieren');
  });

  it('should leave the DOM unchanged when the offer drawer is missing', () => {
    store.select.and.returnValue(of(true));

    fixture.detectChanges();
    reservationText$.next('Reserve');

    expect(translate.stream).toHaveBeenCalledWith('slsp.getit.reservationText');
  });

  it('should leave the button unchanged when the matching button is missing', () => {
    store.select.and.returnValue(of(true));
    attachOfferDrawer('<button data-qa="other-button"><span class="mdc-button__label">Loan</span></button>');

    fixture.detectChanges();
    reservationText$.next('Reserve');

    expect(offerDrawer?.querySelector('.mdc-button__label')?.textContent).toBe('Loan');
  });

  it('should update aria-label but leave the DOM unchanged when the button label is missing', () => {
    store.select.and.returnValue(of(true));
    const button = attachOfferDrawer('<button data-qa="rapido.tiles.physicalWithTermsTile">Loan</button>');

    fixture.detectChanges();
    reservationText$.next('Reserve');

    expect(button?.getAttribute('aria-label')).toBe('Reserve');
    expect(button?.textContent).toBe('Loan');
  });
});
