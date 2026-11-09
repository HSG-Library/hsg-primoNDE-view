import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SlspOffcampusWarningComponent } from './slsp-offcampus-warning.component';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TranslateService } from '@ngx-translate/core';
import { firstValueFrom, of } from 'rxjs';

const RECORD_ID = 'rec1';

function makeState({ onCampus = 'false', openaccess, deliveryEntity }: {
  onCampus?: string;
  openaccess?: string[];
  deliveryEntity?: Record<string, any>;
} = {}) {
  return {
    user: { decodedJwt: { onCampus } },
    'full-display': { selectedRecordId: RECORD_ID },
    Search: {
      entities: {
        [RECORD_ID]: { pnx: { addata: openaccess ? { openaccess } : {} } }
      }
    },
    Delivery: {
      entities: { [RECORD_ID]: deliveryEntity ?? {} }
    },
    viewConfig: { config: { vid: '' } }
  };
}

describe('SlspOffcampusWarningComponent', () => {
  let component: SlspOffcampusWarningComponent;
  let fixture: ComponentFixture<SlspOffcampusWarningComponent>;
  let store: MockStore;

  beforeEach(async () => {
    const translateSpy = jasmine.createSpyObj<TranslateService>('TranslateService', ['stream']);
    translateSpy.stream.and.callFake((key: string) => of(key));

    await TestBed.configureTestingModule({
      imports: [SlspOffcampusWarningComponent],
      providers: [
        provideMockStore({ initialState: makeState() }),
        { provide: TranslateService, useValue: translateSpy }
      ]
    }).compileComponents();

    store = TestBed.inject(MockStore);
    fixture = TestBed.createComponent(SlspOffcampusWarningComponent);
    component = fixture.componentInstance;
  });


  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('does not warn when on campus', async () => {
    store.setState(makeState({ onCampus: 'true' }));
    expect(await firstValueFrom(component.warning$)).toBeNull();
  });


  it('does not warn for open access records', async () => {
    store.setState(makeState({ openaccess: ['true'] }));
    expect(await firstValueFrom(component.warning$)).toBeNull();
  });


  it('warns for Alma-E delivery category', async () => {
    store.setState(makeState({
      deliveryEntity: {
        delivery: {
          deliveryCategory: 'Alma-E',
          electronicServices: [{ ilsApiId: 'alma_123' }]
        }
      }
    }));
    expect(await firstValueFrom(component.warning$)).toBeTruthy();
  });


  it('does not warn for Remote Search Resource from non-CDI source', async () => {
    store.setState(makeState({
      deliveryEntity: {
        delivery: {
          deliveryCategory: 'Remote Search Resource',
          electronicServices: [{ ilsApiId: 'alma_external_999' }]
        }
      }
    }));
    expect(await firstValueFrom(component.warning$)).toBeNull();
  });


  it('warns for Remote Search Resource from CDI source (e.g. Scopus via CDI)', async () => {
    store.setState(makeState({
      deliveryEntity: {
        delivery: {
          deliveryCategory: 'Remote Search Resource',
          electronicServices: [{ ilsApiId: 'cdi_arxiv_primary_2310_06557' }]
        }
      }
    }));
    expect(await firstValueFrom(component.warning$)).toBeTruthy();
  });


  it('does not warn when publicNote indicates World Wide Web access', async () => {
    store.setState(makeState({
      deliveryEntity: {
        delivery: {
          deliveryCategory: 'Alma-E',
          electronicServices: [{ ilsApiId: 'alma_123', publicNote: 'Onlinezugriff via World Wide Web' }]
        }
      }
    }));
    expect(await firstValueFrom(component.warning$)).toBeNull();
  });


  it('does not warn for library stack records', async () => {
    store.setState(makeState({
      deliveryEntity: {
        recordId: 'cdi_librarystack_123',
        delivery: {
          deliveryCategory: 'Alma-E',
          electronicServices: [{ ilsApiId: 'alma_123' }]
        }
      }
    }));
    expect(await firstValueFrom(component.warning$)).toBeNull();
  });


  it('suppresses errors and returns null', async () => {
    store.setState(makeState({
      deliveryEntity: { delivery: { deliveryCategory: 'Alma-E', electronicServices: [{ ilsApiId: 'alma_123' }] } }
    }));
    spyOn<any>(component, 'shouldShowWarningBasedOnDelivery').and.throwError('boom');
    expect(await firstValueFrom(component.warning$)).toBeNull();
  });
});
