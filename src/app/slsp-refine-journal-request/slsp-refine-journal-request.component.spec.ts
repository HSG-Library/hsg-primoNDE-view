import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';

import { SlspRefineJournalRequestComponent } from './slsp-refine-journal-request.component';

describe('SlspRefineJournalRequestComponent', () => {
  let component: SlspRefineJournalRequestComponent;
  let fixture: ComponentFixture<SlspRefineJournalRequestComponent>;
  let storeState: {
    'ngrs-general': {
      chosenOfferInformation: { tileType: string; offerInformation?: unknown };
      refined: boolean;
    };
  };
  let storeListener: ((state: object) => void) | undefined;

  beforeEach(async () => {
    storeState = {
      'ngrs-general': {
        chosenOfferInformation: { tileType: 'physicalJournal' },
        refined: false
      }
    };
    storeListener = undefined;

    await TestBed.configureTestingModule({
      imports: [SlspRefineJournalRequestComponent],
      providers: [{
        provide: Store,
        useValue: {
          subscribe: (callback: (state: object) => void) => {
            storeListener = callback;
            callback(storeState);
            return new Subscription();
          }
        }
      }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspRefineJournalRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should keep the refine button disabled when only volume has a value', () => {
    const refineButton = addRefineButton();
    component.hostComponent = {
      form: {
        controls: {
          volume: { value: '42' },
          publicationDate: { value: null }
        }
      }
    };

    fixture.detectChanges();

    expect(refineButton.disabled).toBeTrue();
  });

  it('should enable the refine button when publication date has exactly four digits', () => {
    const refineButton = addRefineButton();
    component.hostComponent = {
      form: {
        controls: {
          volume: { value: undefined },
          publicationDate: { value: '2026' }
        }
      }
    };

    fixture.detectChanges();

    expect(refineButton.disabled).toBeFalse();
  });

  it('should disable the refine button when offer information exists', () => {
    const refineButton = addRefineButton();
    component.hostComponent = {
      form: {
        controls: {
          publicationDate: { value: '2026' }
        }
      }
    };
    storeState['ngrs-general'].chosenOfferInformation.offerInformation = { id: 'offer' };
    storeListener?.(storeState);
    fixture.detectChanges();

    expect(refineButton.disabled).toBeTrue();
  });

  it('should reset offer information on year changes and enable refine only for a four-digit year', () => {
    const refineButton = addRefineButton();
    component.hostComponent = {
      form: {
        controls: {
          publicationDate: { value: '2026' }
        }
      }
    };
    fixture.detectChanges();

    storeState['ngrs-general'].chosenOfferInformation.offerInformation = { id: 'offer' };
    storeState['ngrs-general'].refined = true;
    storeListener?.(storeState);
    expect(refineButton.disabled).toBeTrue();

    component.hostComponent.form.controls.publicationDate.value = '202';
    fixture.detectChanges();
    expect(storeState['ngrs-general'].chosenOfferInformation.offerInformation).toBeUndefined();
    expect(storeState['ngrs-general'].refined).toBeFalse();
    expect(refineButton.disabled).toBeTrue();

    component.hostComponent.form.controls.publicationDate.value = '2027';
    fixture.detectChanges();
    expect(refineButton.disabled).toBeFalse();
  });

  it('should keep the refine button disabled when publication date is not exactly four digits', () => {
    const refineButton = addRefineButton();
    component.hostComponent = {
      form: {
        controls: {
          publicationDate: { value: '26' }
        }
      }
    };

    fixture.detectChanges();

    expect(refineButton.disabled).toBeTrue();

    component.hostComponent.form.controls.publicationDate.value = '2026a';
    fixture.detectChanges();

    expect(refineButton.disabled).toBeTrue();
  });

  function addRefineButton(): HTMLButtonElement {
    const wrapper = document.createElement('nde-formly-refine-offer-button');
    const button = document.createElement('button');
    wrapper.appendChild(button);
    fixture.nativeElement.appendChild(wrapper);
    return button;
  }
});
