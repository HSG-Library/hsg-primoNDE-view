import { AsyncPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { SafeTranslatePipe } from '../../pipes/safe-translate.pipe';
import { BrokenLinkReport } from '../hsg-report-broken-link.model';

export interface HsgReportBrokenLinkDialogData {
  report: BrokenLinkReport;
}

export interface HsgReportBrokenLinkDialogResult {
  comment: string;
  contact: string;
}

@Component({
  selector: 'custom-hsg-report-broken-link-dialog',
  standalone: true,
  imports: [
    AsyncPipe,
    FormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    SafeTranslatePipe,
  ],
  templateUrl: './hsg-report-broken-link-dialog.component.html',
  styleUrl: './hsg-report-broken-link-dialog.component.scss',
})
export class HsgReportBrokenLinkDialogComponent {
  private readonly dialogRef =
    inject<
      MatDialogRef<
        HsgReportBrokenLinkDialogComponent,
        HsgReportBrokenLinkDialogResult
      >
    >(MatDialogRef);

  public readonly report =
    inject<HsgReportBrokenLinkDialogData>(MAT_DIALOG_DATA).report;
  public readonly comment = signal('');
  public readonly contact = signal('');
  public readonly confirmNoContact = signal(false);

  public send(): void {
    // no contact email -> ask once more before sending
    if (!this.contact().trim() && !this.confirmNoContact()) {
      this.confirmNoContact.set(true);
      return;
    }
    this.dialogRef.close({ comment: this.comment(), contact: this.contact() });
  }
}
