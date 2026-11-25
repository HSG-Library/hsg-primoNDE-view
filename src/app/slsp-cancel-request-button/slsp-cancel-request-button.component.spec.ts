import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';

import { SlspCancelRequestButtonComponent } from './slsp-cancel-request-button.component';

describe('SlspCancelRequestButtonComponent', () => {
  let component: SlspCancelRequestButtonComponent;
  let fixture: ComponentFixture<SlspCancelRequestButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspCancelRequestButtonComponent],
      providers: [
        {
          provide: TranslateService,
          useValue: { get: () => of('translated') }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspCancelRequestButtonComponent);
    component = fixture.componentInstance;
    component.hostComponent = {
      result: {
        status: '',
        type: '',
        statusCode: ''
      }
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should place the expand button before the cancel button in the DOM', () => {
    const row = document.createElement('div');
    row.className = 'flex-row flex-layout-space-between width-100';

    const cancelButton = document.createElement('button');
    cancelButton.dataset['qa'] = 'request-item-cancel-btn';

    const expandWrapper = document.createElement('div');
    expandWrapper.className = 'margin-start-auto';
    const expandButton = document.createElement('button');
    expandButton.dataset['qa'] = 'request-expand-collapse-item-btn';
    expandWrapper.appendChild(expandButton);

    row.append(cancelButton, expandWrapper);
    document.body.appendChild(row);

    try {
      fixture.detectChanges();

      expect(expandWrapper.nextElementSibling).toBe(cancelButton);

      fixture.detectChanges();
      expect(expandWrapper.nextElementSibling).toBe(cancelButton);
    } finally {
      row.remove();
    }
  });
});
