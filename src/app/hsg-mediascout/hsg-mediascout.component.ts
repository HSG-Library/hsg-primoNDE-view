import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  inject,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { HsgMediascoutDialogComponent } from './hsg-mediascout-dialog/hsg-mediascout-dialog.component';
import { HsgStoreService } from '../services/hsg-store.service';

@Component({
  imports: [],
  selector: 'custom-hsg-mediascout',
  standalone: true,
  styleUrl: './hsg-mediascout.component.scss',
  templateUrl: './hsg-mediascout.component.html',
})
export class HsgMediascoutComponent implements OnInit, OnDestroy {
  private dialog = inject(MatDialog);
  private readonly hsgStoreService = inject(HsgStoreService);
  private elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private getItElement: HTMLElement | null = null;

  public ngOnInit(): void {
    this.getItElement = this.elementRef.nativeElement.closest('nde-get-it');
    // Capture phase: runs before the shell's own click handler on the button.
    // Delegated, because the Locate buttons are rendered later (accordion panels).
    this.getItElement?.addEventListener('click', this.onClick, true);
    this.getItElement?.addEventListener('keydown', this.onClick, true);
  }

  public ngOnDestroy(): void {
    this.getItElement?.removeEventListener('click', this.onClick, true);
    this.getItElement?.removeEventListener('keydown', this.onClick, true);
  }

  private onClick = (event: MouseEvent | KeyboardEvent): void => {
    if (event instanceof KeyboardEvent && event.key !== 'Enter') {
      return;
    }
    const target = event.target as Element | null;
    if (!target?.closest('.getit-locate-button')) {
      return;
    }

    const stackMapUrl = this.hsgStoreService.stackMapUrl();
    if (stackMapUrl) {
      event.preventDefault();
      event.stopPropagation();
      this.openDialog(stackMapUrl);
    }
  };

  private openDialog(url: string): void {
    this.dialog.open(HsgMediascoutDialogComponent, {
      data: { url: url.replace(/^http:/, 'https:') },
      width: '90vw',
      height: '90vh',
      maxWidth: '95vw',
      maxHeight: '95vh',
      panelClass: 'hsg-mediascout-dialog',
      ariaLabelledBy: 'hsg-mediascout-dialog-title',
    });
  }
}
