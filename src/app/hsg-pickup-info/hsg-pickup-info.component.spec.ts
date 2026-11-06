import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';
import { RequestFormValue } from '../models/hsg.models';
import { HsgStoreService } from '../services/hsg-store.service';
import {
  HsgPickupInfoComponent,
  needsPickupInfo,
} from './hsg-pickup-info.component';

const SGKBV_PICKUP_LOCATION = '619134100005506$$LIBRARY';
const OTHER_PICKUP_LOCATION = '123456700005506$$LIBRARY';

describe('needsPickupInfo', () => {
  it('is true for the SGKBV pickup location and items of other libraries', () => {
    expect(needsPickupInfo(SGKBV_PICKUP_LOCATION, ['HSG'])).toBeTrue();
    expect(needsPickupInfo(SGKBV_PICKUP_LOCATION, [])).toBeTrue();
  });

  it('is false if the record has a holding in SGSBI', () => {
    expect(needsPickupInfo(SGKBV_PICKUP_LOCATION, ['SGSBI'])).toBeFalse();
    expect(
      needsPickupInfo(SGKBV_PICKUP_LOCATION, ['HSG', 'SGSBI']),
    ).toBeFalse();
  });

  it('is false for other pickup locations', () => {
    expect(needsPickupInfo(OTHER_PICKUP_LOCATION, ['HSG'])).toBeFalse();
    expect(needsPickupInfo('x619134100005506', ['HSG'])).toBeFalse();
  });

  it('is false for missing or non-string pickup locations', () => {
    expect(needsPickupInfo(undefined, ['HSG'])).toBeFalse();
    expect(needsPickupInfo(null, ['HSG'])).toBeFalse();
    expect(needsPickupInfo(619134100005506, ['HSG'])).toBeFalse();
  });
});

describe('HsgPickupInfoComponent', () => {
  let component: HsgPickupInfoComponent;
  let fixture: ComponentFixture<HsgPickupInfoComponent>;
  let formValue$: BehaviorSubject<RequestFormValue>;
  const holdingLibraryCodes = signal<string[]>(['HSG']);

  function createWithPickupLocation(pickupLocation?: string): void {
    formValue$ = new BehaviorSubject<RequestFormValue>({ pickupLocation });
    component.hostComponent = {
      form: {
        get value() {
          return formValue$.value;
        },
        valueChanges: formValue$.asObservable(),
      },
    };
    fixture.detectChanges();
  }

  function infoElement(): HTMLElement | null {
    return fixture.nativeElement.querySelector('.hsg-pickup-info');
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HsgPickupInfoComponent, TranslateModule.forRoot()],
      providers: [
        {
          provide: HsgStoreService,
          useValue: { fullDisplayHoldingLibraryCodes: holdingLibraryCodes },
        },
      ],
    }).compileComponents();

    holdingLibraryCodes.set(['HSG']);

    fixture = TestBed.createComponent(HsgPickupInfoComponent);
    component = fixture.componentInstance;
  });

  it('shows nothing without a form', () => {
    fixture.detectChanges();
    expect(component.showInfo()).toBeFalse();
    expect(infoElement()).toBeNull();
  });

  it('shows the info for the SGKBV pickup location', () => {
    createWithPickupLocation(SGKBV_PICKUP_LOCATION);
    expect(infoElement()).not.toBeNull();
  });

  it('shows nothing for other pickup locations', () => {
    createWithPickupLocation(OTHER_PICKUP_LOCATION);
    expect(infoElement()).toBeNull();
  });

  it('shows nothing if the record has a holding in SGSBI', () => {
    holdingLibraryCodes.set(['SGSBI']);
    createWithPickupLocation(SGKBV_PICKUP_LOCATION);
    expect(infoElement()).toBeNull();
  });

  it('follows changes of the pickup location', () => {
    createWithPickupLocation(OTHER_PICKUP_LOCATION);

    formValue$.next({ pickupLocation: SGKBV_PICKUP_LOCATION });
    fixture.detectChanges();
    expect(infoElement()).not.toBeNull();

    formValue$.next({ pickupLocation: OTHER_PICKUP_LOCATION });
    fixture.detectChanges();
    expect(infoElement()).toBeNull();
  });

  it('keeps the live region in the DOM', () => {
    createWithPickupLocation(OTHER_PICKUP_LOCATION);
    expect(
      fixture.nativeElement.querySelector('[role="status"]'),
    ).not.toBeNull();
  });
});
