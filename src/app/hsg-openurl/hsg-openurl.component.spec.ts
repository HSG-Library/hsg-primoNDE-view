import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TranslateModule } from '@ngx-translate/core';

import { HsgOpenurlComponent } from './hsg-openurl.component';

interface OpenurlStateOptions {
  routerState?: string;
  availability?: string[];
  isbn?: string;
  issn?: string;
}

function createState({
  routerState = '',
  availability = [],
  isbn,
  issn,
}: OpenurlStateOptions = {}) {
  return {
    routerState: { routerState },
    router: {
      state: {
        root: {
          queryParams: {
            'rft.isbn': isbn,
            'rft.issn': issn,
          },
        },
      },
    },
    Delivery: {
      entities: {
        record1: { delivery: { availability } },
      },
    },
    'full-display': { selectedRecordId: 'record1' },
    Search: { entities: {} },
  };
}

describe('HsgOpenurlComponent', () => {
  let component: HsgOpenurlComponent;
  let fixture: ComponentFixture<HsgOpenurlComponent>;
  let store: MockStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HsgOpenurlComponent, TranslateModule.forRoot()],
      providers: [provideMockStore({ initialState: createState() })],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    fixture = TestBed.createComponent(HsgOpenurlComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function setState(options: OpenurlStateOptions): void {
    store.setState(createState(options));
    fixture.detectChanges();
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the hint only for OpenURL requests without inventory', () => {
    setState({
      routerState: 'openurl',
      availability: ['no_inventory'],
    });
    expect(
      fixture.nativeElement.querySelector('.hsg-openurl-container'),
    ).toBeTruthy();

    setState({ routerState: 'openurl', availability: ['available'] });
    expect(
      fixture.nativeElement.querySelector('.hsg-openurl-container'),
    ).toBeNull();

    setState({ routerState: 'search', availability: ['no_inventory'] });
    expect(
      fixture.nativeElement.querySelector('.hsg-openurl-container'),
    ).toBeNull();
  });
});
