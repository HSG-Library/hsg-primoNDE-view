import { Component, inject, OnInit, signal } from '@angular/core';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { A11yModule } from '@angular/cdk/a11y';
import { SafeTranslatePipe } from '../pipes/safe-translate.pipe';

interface DialogData {
  url: string;
}

@Component({
  selector: 'custom-hsg-mediascout-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    A11yModule,
    SafeTranslatePipe,
  ],
  template: `
    <div class="hsg-mediascout-dialog-container">
      <span id="hsg-mediascout-dialog-title" hidden>
        {{ 'hsg.mediascout.dialogTitle' | safeTranslate | async }}
      </span>
      <div class="hsg-mediascout-dialog-actions">
        <button
          mat-icon-button
          (click)="onClose()"
          aria-label="Close MediaScout"
          class="hsg-mediascout-close-button"
          cdkFocusInitial
        >
          <mat-icon>close</mat-icon>
        </button>
      </div>
      <div class="hsg-mediascout-dialog-content">
        <iframe
          [src]="iframeSrc()"
          [attr.title]="'hsg.mediascout.dialogTitle' | safeTranslate | async"
          frameborder="0"
          allowfullscreen
          class="hsg-mediascout-iframe"
        ></iframe>
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
    }

    .hsg-mediascout-dialog-container {
      display: flex;
      flex-direction: column;
      height: 100%;
      width: 100%;
    }

    .hsg-mediascout-dialog-content {
      flex-grow: 1;
      display: flex;
      overflow: auto;
    }

    .hsg-mediascout-iframe {
      flex-grow: 1;
      width: 100%;
      height: 100%;
      border: none;
    }

    .hsg-mediascout-dialog-actions {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      padding: 8px;
      border-bottom: 1px solid rgba(0, 0, 0, 0.12);
    }

    .hsg-mediascout-close-button {
      cursor: pointer;
    }
  `,
})
export class HsgMediascoutDialogComponent implements OnInit {
  private dialogRef = inject(MatDialogRef<HsgMediascoutDialogComponent>);
  private data = inject(MAT_DIALOG_DATA) as DialogData;
  private sanitizer = inject(DomSanitizer);

  public iframeSrc = signal<SafeResourceUrl | null>(null);

  public ngOnInit(): void {
    if (this.data && this.data.url) {
      // Sanitize the URL for use in iframe src
      this.iframeSrc.set(this.sanitizer.bypassSecurityTrustResourceUrl(this.data.url));
    }
  }

  public onClose(): void {
    this.dialogRef.close();
  }
}
