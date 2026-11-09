import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of, Subject } from 'rxjs';

import { SlspGetitHoldingReservationComponent } from './slsp-getit-holding-reservation.component';

describe('SlspGetitHoldingReservationComponent', () => {
  let component: SlspGetitHoldingReservationComponent;
  let fixture: ComponentFixture<SlspGetitHoldingReservationComponent>;
  let translate: jasmine.SpyObj<TranslateService>;
  let reservationText$: Subject<string>;
  const originalMutationObserver = window.MutationObserver;
  let mutationObserverInstances: Array<{ trigger: () => void }> = [];

  const stubMutationObserver = () => {
    mutationObserverInstances = [];
    (window as any).MutationObserver = class {
      private readonly callback: MutationCallback;

      constructor(cb: MutationCallback) {
        this.callback = cb;
      }

      disconnect(): void { /* no-op */ }
      observe(): void {
        mutationObserverInstances.push({
          trigger: () => this.callback([], this as any)
        });
      }
    } as any;
  };

  beforeEach(async () => {
    translate = jasmine.createSpyObj<TranslateService>('TranslateService', ['stream']);
    reservationText$ = new Subject<string>();
    translate.stream.and.returnValue(reservationText$.asObservable());

    await TestBed.configureTestingModule({
      imports: [SlspGetitHoldingReservationComponent],
      providers: [{ provide: TranslateService, useValue: translate }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspGetitHoldingReservationComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    (window as any).MutationObserver = originalMutationObserver;
    fixture.destroy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not request a reservation translation for available locations', () => {
    component.hostComponent = { location: () => ({ availabilityStatus: 'available' }) };

    fixture.detectChanges();

    expect(translate.stream).not.toHaveBeenCalled();
  });

  it('should not request a reservation translation while holdings are being checked', () => {
    component.hostComponent = { location: () => ({ availabilityStatus: 'check_holdings' }) };

    fixture.detectChanges();

    expect(translate.stream).not.toHaveBeenCalled();
  });

  it('should not throw and should skip translation when hostComponent.location throws', () => {
    component.hostComponent = {
      location: () => { throw new Error('signal not available'); }
    };

    expect(() => fixture.detectChanges()).not.toThrow();
    expect(translate.stream).not.toHaveBeenCalled();
  });

  it('should replace the holding request button label when the location is unavailable', () => {
    component.hostComponent = { location: () => ({ availabilityStatus: 'unavailable' }) };
    const location = document.createElement('nde-location');
    const requests = document.createElement('nde-location-items-requests');
    const button = document.createElement('button');
    button.setAttribute('data-qa', 'alma-request-button-AlmaRequest');
    button.innerHTML = '<span class="getit-service-button"><b>Loan</b></span>';
    requests.appendChild(button);
    requests.appendChild(fixture.nativeElement);
    location.appendChild(requests);
    document.body.appendChild(location);

    fixture.detectChanges();
    reservationText$.next('Reserve');

    expect(translate.stream).toHaveBeenCalledWith('slsp.getit.reservationText');
    expect(button.querySelector('b')?.textContent).toBe('Reserve');
    location.remove();
  });

  it('should update the existing button when the language changes', () => {
    component.hostComponent = { location: () => ({ availabilityStatus: 'unavailable' }) };
    const location = document.createElement('nde-location');
    const requests = document.createElement('nde-location-items-requests');
    const button = document.createElement('button');
    button.setAttribute('data-qa', 'alma-request-button-AlmaRequest');
    button.innerHTML = '<span class="getit-service-button"><b>Loan</b></span>';
    requests.appendChild(button);
    requests.appendChild(fixture.nativeElement);
    location.appendChild(requests);
    document.body.appendChild(location);

    fixture.detectChanges();
    reservationText$.next('Reserve');
    reservationText$.next('Reservieren');

    expect(button.querySelector('b')?.textContent).toBe('Reservieren');
    location.remove();
  });

  it('should not throw when the requests container is missing from the DOM', () => {
    component.hostComponent = { location: () => ({ availabilityStatus: 'unavailable' }) };

    fixture.detectChanges();

    expect(() => reservationText$.next('Reserve')).not.toThrow();
  });

  it('should update the button when it is added later within the requests container', () => {
    component.hostComponent = { location: () => ({ availabilityStatus: 'unavailable' }) };
    const location = document.createElement('nde-location');
    const requests = document.createElement('nde-location-items-requests');
    const button = document.createElement('button');
    button.setAttribute('data-qa', 'alma-request-button-AlmaRequest');
    button.innerHTML = '<span class="getit-service-button"><b>Loan</b></span>';

    stubMutationObserver();

    requests.appendChild(fixture.nativeElement);
    location.appendChild(requests);
    document.body.appendChild(location);

    fixture.detectChanges();
    reservationText$.next('Reserve');

    requests.appendChild(button);
    mutationObserverInstances[0]?.trigger();

    expect(button.querySelector('b')?.textContent).toBe('Reserve');
    location.remove();
  });

  it('should use the latest translation when the button is added after a language change', () => {
    component.hostComponent = { location: () => ({ availabilityStatus: 'unavailable' }) };
    const location = document.createElement('nde-location');
    const requests = document.createElement('nde-location-items-requests');
    const button = document.createElement('button');
    button.setAttribute('data-qa', 'alma-request-button-AlmaRequest');
    button.innerHTML = '<span class="getit-service-button"><b>Loan</b></span>';

    stubMutationObserver();

    requests.appendChild(fixture.nativeElement);
    location.appendChild(requests);
    document.body.appendChild(location);

    fixture.detectChanges();
    reservationText$.next('Reserve');
    reservationText$.next('Reservieren');

    requests.appendChild(button);
    mutationObserverInstances[mutationObserverInstances.length - 1]?.trigger();

    expect(button.querySelector('b')?.textContent).toBe('Reservieren');
    location.remove();
  });
});
