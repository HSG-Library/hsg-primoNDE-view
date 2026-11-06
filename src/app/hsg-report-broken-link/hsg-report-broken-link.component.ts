import { AsyncPipe } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import {
  EMPTY,
  Observable,
  catchError,
  filter,
  map,
  switchMap,
  tap,
} from 'rxjs';
import { HSG_ERROR_LOG_PREFIX } from '../hsg-error-handler/hsg-error-handler';
import { HsgStoreService } from '../services/hsg-store.service';
import { SafeTranslatePipe } from '../pipes/safe-translate.pipe';
import { hsgReportBrokenLinkConfig } from './hsg-report-broken-link.config';
import {
  BrokenLinkReport,
  buildComment,
  buildReport,
} from './hsg-report-broken-link.model';
import {
  HsgReportBrokenLinkDialogComponent,
  HsgReportBrokenLinkDialogData,
  HsgReportBrokenLinkDialogResult,
} from './hsg-report-broken-link-dialog/hsg-report-broken-link-dialog.component';

type ReportStatus = 'idle' | 'sending' | 'sent' | 'error';

@Component({
  selector: 'custom-hsg-report-broken-link',
  standalone: true,
  imports: [AsyncPipe, MatIconModule, SafeTranslatePipe],
  templateUrl: './hsg-report-broken-link.component.html',
  styleUrl: './hsg-report-broken-link.component.scss',
})
export class HsgReportBrokenLinkComponent {
  private readonly hsgStoreService = inject(HsgStoreService);
  private readonly http = inject(HttpClient);
  private readonly dialog = inject(MatDialog);

  public readonly isVisible = computed<boolean>(
    () => !!this.hsgStoreService.fullDisplayRecord(),
  );
  public readonly status = signal<ReportStatus>('idle');

  public openReportDialog(): void {
    const report = buildReport(
      this.hsgStoreService.fullDisplayRecord(),
      this.hsgStoreService.isOnCampus(),
    );
    this.dialog
      .open<
        HsgReportBrokenLinkDialogComponent,
        HsgReportBrokenLinkDialogData,
        HsgReportBrokenLinkDialogResult
      >(HsgReportBrokenLinkDialogComponent, {
        data: { report },
        width: '600px',
        maxWidth: 'calc(100vw - 2rem)',
      })
      .afterClosed()
      .pipe(
        // no result -> cancelled
        filter((result): result is HsgReportBrokenLinkDialogResult => !!result),
        map((result) => ({
          ...report,
          comment: buildComment(result.comment, result.contact),
        })),
        tap(() => this.status.set('sending')),
        switchMap((reportWithComment) => this.sendReport(reportWithComment)),
        tap(() => this.status.set('sent')),
        catchError((error: HttpErrorResponse) => {
          console.error(
            HSG_ERROR_LOG_PREFIX,
            'HsgReportBrokenLinkComponent: could not send report',
            error,
          );
          this.status.set('error');
          return EMPTY;
        }),
      )
      .subscribe();
  }

  private sendReport(report: BrokenLinkReport): Observable<unknown> {
    return this.http.post(hsgReportBrokenLinkConfig.reportEndpoint, report, {
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
