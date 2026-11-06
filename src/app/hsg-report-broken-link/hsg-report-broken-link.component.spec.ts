import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { MatDialog } from '@angular/material/dialog';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TranslateModule } from '@ngx-translate/core';
import { of } from 'rxjs';

import { PnxDoc } from '../models/hsg.models';
import { HsgReportBrokenLinkComponent } from './hsg-report-broken-link.component';
import { hsgReportBrokenLinkConfig } from './hsg-report-broken-link.config';
import { HsgReportBrokenLinkDialogResult } from './hsg-report-broken-link-dialog/hsg-report-broken-link-dialog.component';
import { buildComment, buildReport } from './hsg-report-broken-link.model';

describe('HsgReportBrokenLinkComponent', () => {
  let component: HsgReportBrokenLinkComponent;
  let fixture: ComponentFixture<HsgReportBrokenLinkComponent>;
  // result the mocked dialog closes with (undefined = cancelled)
  let dialogResult: HsgReportBrokenLinkDialogResult | undefined;

  beforeEach(async () => {
    dialogResult = undefined;
    await TestBed.configureTestingModule({
      imports: [HsgReportBrokenLinkComponent, TranslateModule.forRoot()],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideMockStore({ initialState: {} }),
        {
          provide: MatDialog,
          useValue: { open: () => ({ afterClosed: () => of(dialogResult) }) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HsgReportBrokenLinkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('is hidden without a full display record', () => {
    expect(component.isVisible()).toBeFalse();
  });

  it('is shown for every record, also open access', () => {
    const store = TestBed.inject(MockStore);
    const stateWithRecord = (addata: object) => ({
      'full-display': { selectedRecordId: 'record1' },
      Search: { entities: { record1: { pnx: { addata } } } },
    });

    store.setState(stateWithRecord({}));
    expect(component.isVisible()).toBeTrue();

    store.setState(stateWithRecord({ oa: ['free_for_read'] }));
    expect(component.isVisible()).toBeTrue();
  });

  describe('sending a report', () => {
    let httpTesting: HttpTestingController;

    beforeEach(() => {
      httpTesting = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
      httpTesting.verify();
    });

    it('sends nothing when the dialog is cancelled', () => {
      component.openReportDialog();

      httpTesting.expectNone(hsgReportBrokenLinkConfig.reportEndpoint);
      expect(component.status()).toBe('idle');
    });

    it('sends the report with the contact appended to the comment', () => {
      dialogResult = {
        comment: 'Link führt ins Leere',
        contact: 'name@example.com',
      };
      component.openReportDialog();

      const request = httpTesting.expectOne(
        hsgReportBrokenLinkConfig.reportEndpoint,
      );
      expect(request.request.method).toBe('POST');
      expect(request.request.body.comment).toBe(
        'Link führt ins Leere name@example.com',
      );
      expect(component.status()).toBe('sending');

      request.flush({});
      expect(component.status()).toBe('sent');
    });

    it('shows an error status and logs when sending fails', () => {
      const consoleSpy = spyOn(console, 'error');
      dialogResult = { comment: '', contact: 'name@example.com' };
      component.openReportDialog();

      httpTesting
        .expectOne(hsgReportBrokenLinkConfig.reportEndpoint)
        .flush('error', { status: 500, statusText: 'Server Error' });

      expect(component.status()).toBe('error');
      expect(consoleSpy).toHaveBeenCalled();
    });
  });
});

describe('hsg-report-broken-link model', () => {
  const record = {
    pnx: {
      control: { recordid: ['cdi_askewsholts_vlebooks_9783658431679'] },
      display: {
        title: ['Gerontologie Gestern, Heute und Morgen'],
        creator: ['Hahmann, Julia', 'Baresel, Kira'],
        creationdate: ['2023'],
        type: ['book'],
        identifier: [
          'ISBN: 9783658431662',
          'EISBN: 9783658431679',
          'OCLC: 1402815131',
        ],
      },
      addata: {},
    },
    // test data contains only the fields the model uses
  } as PnxDoc;

  it('builds the report from the pnx', () => {
    const report = buildReport(record, true);
    expect(report.title).toBe('Gerontologie Gestern, Heute und Morgen');
    expect(report.creator).toBe('Hahmann, Julia, Baresel, Kira');
    expect(report.mmsId).toBe('cdi_askewsholts_vlebooks_9783658431679');
    expect(report.identifier).toBe('ISBN: 9783658431662, EISBN: 9783658431679');
    expect(report.onCampus).toBeTrue();
    expect(report.comment).toBe('');
  });

  it('appends the contact to the comment', () => {
    expect(buildComment('Link führt ins Leere', 'name@example.com')).toBe(
      'Link führt ins Leere name@example.com',
    );
    expect(buildComment('', 'name@example.com')).toBe('name@example.com');
    expect(buildComment(' ', '')).toBe('');
  });
});
