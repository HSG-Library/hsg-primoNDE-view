import { Component, inject, OnInit, signal } from '@angular/core';
import {
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { A11yModule } from '@angular/cdk/a11y';
import { SafeTranslatePipe } from '../../pipes/safe-translate.pipe';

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
  templateUrl: './hsg-mediascout-dialog.component.html',
  styleUrls: ['./hsg-mediascout-dialog.component.scss'],
})
export class HsgMediascoutDialogComponent implements OnInit {
  private dialogRef = inject(MatDialogRef<HsgMediascoutDialogComponent>);
  private data = inject(MAT_DIALOG_DATA) as DialogData;
  private sanitizer = inject(DomSanitizer);

  public iframeSrc = signal<SafeResourceUrl | null>(null);

  public ngOnInit(): void {
    if (this.data && this.data.url) {
      // Sanitize the URL for use in iframe src
      this.iframeSrc.set(
        this.sanitizer.bypassSecurityTrustResourceUrl(this.data.url),
      );
    }
  }

  public onClose(): void {
    this.dialogRef.close();
  }
}
