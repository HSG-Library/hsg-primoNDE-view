import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';

import { SlspLoanItemComponent } from './slsp-loan-item.component';

describe('SlspLoanItemComponent', () => {
  let fixture: ComponentFixture<SlspLoanItemComponent>;
  let store: MockStore;
  let testHost: HTMLDivElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspLoanItemComponent],
      providers: [
        provideMockStore({
          initialState: {
            account: {
              loansList: []
            }
          }
        })
      ]
    }).compileComponents();

    store = TestBed.inject(MockStore);
    fixture = TestBed.createComponent(SlspLoanItemComponent);
    testHost = document.createElement('div');
    document.body.appendChild(testHost);
  });

  afterEach(() => {
    fixture.destroy();
    testHost.remove();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('marks matching Rapido and 41SLSP loans and replaces their title links', fakeAsync(() => {
    testHost.innerHTML = `
      <nde-loans>
        <nde-loan-item>
          <div class="loan-title">
            <a class="title-link" data-qa="loans-item-title" href="/fulldisplay?docid=alma12345&amp;lang=de">Rapido title</a>
          </div>
        </nde-loan-item>
        <nde-loan-item>
          <div class="loan-title">
            <a data-qa="loans-item-title" href="/fulldisplay?docid=ALMA67890">ILL title</a>
          </div>
        </nde-loan-item>
      </nde-loans>
    `;

    fixture.detectChanges();
    store.setState({
      account: {
        loansList: [
          { mmsid: '12345', itembarcode: 'rapido-001' },
          { mmsid: '67890', itembarcode: '41SLSP_NETWORK' }
        ]
      }
    });
    tick(0);

    const loanItems = testHost.querySelectorAll('nde-loan-item');
    expect(loanItems[0].classList.contains('slsp-rapido-loan')).toBeTrue();
    expect(loanItems[1].classList.contains('slsp-rapido-loan')).toBeTrue();

    const spans = testHost.querySelectorAll('.loan-title span');
    expect(spans.length).toBe(2);
    expect(spans[0].textContent).toBe('Rapido title');
    expect(spans[0].className).toBe('title-link');
    expect(spans[1].textContent).toBe('ILL title');
    expect(testHost.querySelectorAll('.loan-title a[data-qa="loans-item-title"]').length).toBe(0);
  }));

  it('leaves non-Rapido loans and unmatched title links unchanged', fakeAsync(() => {
    testHost.innerHTML = `
      <nde-loans>
        <nde-loan-item>
          <div class="loan-title">
            <a data-qa="loans-item-title" href="/fulldisplay?docid=alma11111">Normal loan</a>
          </div>
        </nde-loan-item>
        <nde-loan-item>
          <div class="loan-title">
            <a data-qa="loans-item-title" href="/fulldisplay?docid=alma22222">Unmatched loan</a>
          </div>
        </nde-loan-item>
      </nde-loans>
    `;

    fixture.detectChanges();
    store.setState({
      account: {
        loansList: [
          { mmsid: '11111', itembarcode: 'NORMAL-001' },
          { mmsid: '33333', itembarcode: 'RAPIDO-001' }
        ]
      }
    });
    tick(0);

    expect(testHost.querySelectorAll('.loan-title a').length).toBe(2);
    expect(testHost.querySelectorAll('.loan-title span').length).toBe(0);
    expect(testHost.querySelectorAll('nde-loan-item.slsp-rapido-loan').length).toBe(0);
  }));

  it('coalesces rapid store updates and applies only the latest loans', fakeAsync(() => {
    testHost.innerHTML = `
      <nde-loans>
        <nde-loan-item>
          <div class="loan-title">
            <a data-qa="loans-item-title" href="/fulldisplay?docid=alma12345">First loan</a>
          </div>
        </nde-loan-item>
        <nde-loan-item>
          <div class="loan-title">
            <a data-qa="loans-item-title" href="/fulldisplay?docid=alma67890">Latest loan</a>
          </div>
        </nde-loan-item>
      </nde-loans>
    `;

    fixture.detectChanges();
    store.setState({
      account: {
        loansList: [{ mmsid: '12345', itembarcode: 'RAPIDO-001' }]
      }
    });
    store.setState({
      account: {
        loansList: [{ mmsid: '67890', itembarcode: 'RAPIDO-002' }]
      }
    });
    tick(0);

    expect(testHost.querySelector('.loan-title a[href*="12345"]')).not.toBeNull();
    expect(testHost.querySelector('.loan-title span')?.textContent).toBe('Latest loan');
  }));

  it('does not throw when the loans root is absent', fakeAsync(() => {
    fixture.detectChanges();
    store.setState({
      account: {
        loansList: [{ mmsid: '12345', itembarcode: 'RAPIDO-001' }]
      }
    });

    expect(() => tick(0)).not.toThrow();
    expect(testHost.querySelector('nde-loans')).toBeNull();
  }));

  it('clears a pending DOM update when destroyed', fakeAsync(() => {
    testHost.innerHTML = `
      <nde-loans>
        <nde-loan-item>
          <div class="loan-title">
            <a data-qa="loans-item-title" href="/fulldisplay?docid=alma12345">Rapido title</a>
          </div>
        </nde-loan-item>
      </nde-loans>
    `;

    fixture.detectChanges();
    store.setState({
      account: {
        loansList: [{ mmsid: '12345', itembarcode: 'RAPIDO-001' }]
      }
    });
    fixture.destroy();
    tick(0);

    expect(testHost.querySelector('.loan-title a')).not.toBeNull();
    expect(testHost.querySelector('nde-loan-item')?.classList.contains('slsp-rapido-loan')).toBeFalse();
  }));
});
