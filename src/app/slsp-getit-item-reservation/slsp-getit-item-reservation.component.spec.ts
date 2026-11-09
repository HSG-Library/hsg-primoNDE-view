import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of, Subject } from 'rxjs';

import { SlspGetitItemReservationComponent } from './slsp-getit-item-reservation.component';

describe('SlspGetitItemReservationComponent', () => {
  let component: SlspGetitItemReservationComponent;
  let fixture: ComponentFixture<SlspGetitItemReservationComponent>;
  let translate: jasmine.SpyObj<TranslateService>;
  let reservationText$: Subject<string>;
  let locationItem: HTMLElement;

  beforeEach(async () => {
    translate = jasmine.createSpyObj<TranslateService>('TranslateService', ['get', 'stream']);
    reservationText$ = new Subject<string>();
    translate.stream.and.returnValue(reservationText$.asObservable());

    await TestBed.configureTestingModule({
      imports: [SlspGetitItemReservationComponent],
      providers: [{ provide: TranslateService, useValue: translate }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspGetitItemReservationComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    fixture.destroy();
    locationItem?.remove();
  });

  function attachLocationItem(buttonMarkup = ''): HTMLButtonElement | null {
    locationItem = document.createElement('nde-location-item');
    locationItem.innerHTML = `<div data-qa="AlmaItemRequest">${buttonMarkup}</div>`;
    document.body.appendChild(locationItem);
    locationItem.appendChild(fixture.nativeElement);
    return locationItem.querySelector('button');
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should match a loan status without an expected date', (done) => {
    translate.get.and.returnValue(of({
      'c.uresolver.getit2.item_list.status.LOAN.with_no_expected_date': 'Ausgeliehen - kein Fälligkeitsdatum',
      'c.uresolver.getit2.item_list.status.OVERDUE.with_expected_date': 'Ausgeliehen - überfällig seit {0}',
      'c.uresolver.getit2.item_list.status.LOAN.with_expected_date': 'Ausgeliehen bis {0}'
    }));
    component.hostComponent = { item: { itemstatusname: 'Ausgeliehen - kein Fälligkeitsdatum' } };

    (component as any).isItemUnavailable().subscribe((result: boolean) => {
      expect(result).toBeTrue();
      done();
    });
  });

  it('should match an overdue status with a date placeholder', (done) => {
    translate.get.and.returnValue(of({
      'c.uresolver.getit2.item_list.status.LOAN.with_no_expected_date': 'On loan - no due date',
      'c.uresolver.getit2.item_list.status.OVERDUE.with_expected_date': 'On loan - overdue since {0}',
      'c.uresolver.getit2.item_list.status.LOAN.with_expected_date': 'On loan until {0}'
    }));
    component.hostComponent = { item: { itemstatusname: 'On loan - overdue since 08/09/2026' } };

    (component as any).isItemUnavailable().subscribe((result: boolean) => {
      expect(result).toBeTrue();
      done();
    });
  });

  it('should match a loan status with the indexed placeholder', (done) => {
    translate.get.and.returnValue(of({
      'c.uresolver.getit2.item_list.status.LOAN.with_no_expected_date': 'On loan - no due date',
      'c.uresolver.getit2.item_list.status.OVERDUE.with_expected_date': 'On loan - overdue since {{idx_0}}',
      'c.uresolver.getit2.item_list.status.LOAN.with_expected_date': 'On loan until {{idx_0}}'
    }));
    component.hostComponent = { item: { itemstatusname: 'On loan until 21/09/2026' } };

    (component as any).isItemUnavailable().subscribe((result: boolean) => {
      expect(result).toBeTrue();
      done();
    });
  });

  it('should return false when the item status does not match any loan status', (done) => {
    translate.get.and.returnValue(of({
      'c.uresolver.getit2.item_list.status.LOAN.with_no_expected_date': 'On loan - no due date',
      'c.uresolver.getit2.item_list.status.OVERDUE.with_expected_date': 'On loan - overdue since {0}',
      'c.uresolver.getit2.item_list.status.LOAN.with_expected_date': 'On loan until {0}'
    }));
    component.hostComponent = { item: { itemstatusname: 'Available' } };

    (component as any).isItemUnavailable().subscribe((result: boolean) => {
      expect(result).toBeFalse();
      done();
    });
  });

  it('should return false when no item status is available', (done) => {
    component.hostComponent = { item: {} };

    (component as any).isItemUnavailable().subscribe((result: boolean) => {
      expect(result).toBeFalse();
      expect(translate.get).not.toHaveBeenCalled();
      done();
    });
  });

  it('should treat the Bookbinder status as unavailable', (done) => {
    component.hostComponent = { item: { itemstatusname: 'Buchbinder / Bookbinder' } };

    (component as any).isItemUnavailable().subscribe((result: boolean) => {
      expect(result).toBeTrue();
      expect(translate.get).not.toHaveBeenCalled();
      done();
    });
  });

  it('should update the button text initially and on language changes', () => {
    translate.get.and.returnValue(of({
      'c.uresolver.getit2.item_list.status.LOAN.with_no_expected_date': 'On loan - no due date',
      'c.uresolver.getit2.item_list.status.OVERDUE.with_expected_date': 'On loan - overdue since {0}',
      'c.uresolver.getit2.item_list.status.LOAN.with_expected_date': 'On loan until {0}'
    }));
    component.hostComponent = { item: { itemstatusname: 'On loan - no due date' } };
    const button = attachLocationItem('<button class="getit-service-button extra-class">Get it</button>');

    component.ngAfterViewInit();
    reservationText$.next('Reserve');
    expect(button?.textContent).toBe('Reserve');

    reservationText$.next('Reservieren');
    expect(button?.textContent).toBe('Reservieren');
  });

  it('should leave the DOM unchanged when the location item is missing', () => {
    translate.get.and.returnValue(of({
      'c.uresolver.getit2.item_list.status.LOAN.with_no_expected_date': 'On loan - no due date',
      'c.uresolver.getit2.item_list.status.OVERDUE.with_expected_date': 'On loan - overdue since {0}',
      'c.uresolver.getit2.item_list.status.LOAN.with_expected_date': 'On loan until {0}'
    }));
    component.hostComponent = { item: { itemstatusname: 'On loan - no due date' } };

    expect(() => component.ngAfterViewInit()).not.toThrow();
    reservationText$.next('Reserve');
    expect(translate.stream).toHaveBeenCalledWith('slsp.getit.reservationText');
  });

  it('should leave the DOM unchanged when the reservation button is missing', () => {
    translate.get.and.returnValue(of({
      'c.uresolver.getit2.item_list.status.LOAN.with_no_expected_date': 'On loan - no due date',
      'c.uresolver.getit2.item_list.status.OVERDUE.with_expected_date': 'On loan - overdue since {0}',
      'c.uresolver.getit2.item_list.status.LOAN.with_expected_date': 'On loan until {0}'
    }));
    component.hostComponent = { item: { itemstatusname: 'On loan - no due date' } };
    attachLocationItem('<span>Other content</span>');

    expect(() => component.ngAfterViewInit()).not.toThrow();
    reservationText$.next('Reserve');
  });
});
