import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';

import { SlspRapidoBoxArrangementComponent } from './slsp-rapido-box-arrangement.component';

describe('SlspRapidoBoxArrangementComponent', () => {
  let component: SlspRapidoBoxArrangementComponent;
  let fixture: ComponentFixture<SlspRapidoBoxArrangementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspRapidoBoxArrangementComponent],
      providers: [
        { provide: TranslateService, useValue: { get: () => of('Best offer') } }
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

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
