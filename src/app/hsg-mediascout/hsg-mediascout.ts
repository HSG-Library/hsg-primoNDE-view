import { Component, ElementRef, OnDestroy, OnInit, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { HsgMediascoutDialogComponent } from './hsg-mediascout-dialog.component';

@Component({
  imports: [],
  selector: 'custom-hsg-mediascout',
  standalone: true,
  styleUrl: './hsg-mediascout.scss',
  templateUrl: './hsg-mediascout.html',
})
export class HsgMediascout implements OnInit, OnDestroy {
  private dialog = inject(MatDialog);
  private elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private getItElement: HTMLElement | null = null;

  public ngOnInit(): void {
    this.getItElement = this.elementRef.nativeElement.closest('nde-get-it');
    console.log('HsgMediascout initialized, getItElement:', this.getItElement);
    // Capture phase: runs before the shell's own click handler on the button.
    // Delegated, because the Locate buttons are rendered later (accordion panels).
    this.getItElement?.addEventListener('click', this.onClick, true);
  }

  public ngOnDestroy(): void {
    this.getItElement?.removeEventListener('click', this.onClick, true);
  }

  private onClick = (event: MouseEvent): void => {
    const target = event.target as Element | null;
    if (!target?.closest('.getit-locate-button')) {
      return;
    }

    // The button has no href: the shell calls window.open(url). Take over that one
    // call to get the URL and show it in a dialog instead of a new tab.
    const originalOpen = window.open;
    window.open = (url?: string | URL): WindowProxy | null => {
      window.open = originalOpen;
      if (url) {
        this.openDialog(url.toString());
      }
      return null;
    };
    setTimeout(() => {
      window.open = originalOpen;
    }, 0);
  };

  private openDialog(url: string): void {
    this.dialog.open(HsgMediascoutDialogComponent, {
      data: { url: url.replace(/^http:/, 'https:') },
      width: '90vw',
      height: '90vh',
      maxWidth: '95vw',
      maxHeight: '95vh',
      panelClass: 'hsg-mediascout-dialog',
      autoFocus: false,
    });
  }
}


