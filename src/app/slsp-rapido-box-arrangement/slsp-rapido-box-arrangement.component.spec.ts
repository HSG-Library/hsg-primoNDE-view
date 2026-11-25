import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';

import { SlspRapidoBoxArrangementComponent } from './slsp-rapido-box-arrangement.component';

describe('SlspRapidoBoxArrangementComponent', () => {
  let component: SlspRapidoBoxArrangementComponent;
  let fixture: ComponentFixture<SlspRapidoBoxArrangementComponent>;
  let translation: BehaviorSubject<string>;
  let targetContainer: HTMLDivElement;

  beforeEach(async () => {
    translation = new BehaviorSubject('Best offer');
    targetContainer = document.createElement('div');
    const target = document.createElement('span');
    target.setAttribute('data-qa', 'rapido.tiles.physicalJournalLine2');
    targetContainer.appendChild(target);
    document.body.appendChild(targetContainer);

    await TestBed.configureTestingModule({
      imports: [SlspRapidoBoxArrangementComponent],
      providers: [
        { provide: TranslateService, useValue: { stream: () => translation } }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspRapidoBoxArrangementComponent);
    component = fixture.componentInstance;
    component.hostComponent = {
      ngrsOfferComponent: {
        tileType: 'RapidoPhysicalTile',
        isPhysicalWithoutTerms: false
      }
    };
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    targetContainer.remove();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('updates the title when the language changes without adding duplicate labels', () => {
    translation.next('Meilleure offre');

    const labels = targetContainer.querySelectorAll('.slsp-rapido-title-copy');
    expect(labels.length).toBe(1);
    expect(labels[0].textContent).toBe('Meilleure offre');
  });
});
