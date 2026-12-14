import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { TranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';

import { HsgMediascoutDialogComponent } from './hsg-mediascout-dialog.component';

describe('HsgMediascoutDialogComponent', () => {
  let fixture: ComponentFixture<HsgMediascoutDialogComponent>;
  let dialogRef: jasmine.SpyObj<MatDialogRef<HsgMediascoutDialogComponent>>;
  let translation: BehaviorSubject<string>;

  beforeEach(async () => {
    dialogRef = jasmine.createSpyObj('MatDialogRef', ['close']);
    translation = new BehaviorSubject(
      'Map showing the location of the book in the library',
    );

    await TestBed.configureTestingModule({
      imports: [HsgMediascoutDialogComponent, NoopAnimationsModule],
      providers: [
        { provide: MatDialogRef, useValue: dialogRef },
        {
          provide: MAT_DIALOG_DATA,
          useValue: { url: 'https://example.test/mediascout' },
        },
        { provide: TranslateService, useValue: { stream: () => translation } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HsgMediascoutDialogComponent);
    fixture.detectChanges();
  });

  it('shows the map with a hidden, translated dialog label and iframe title', () => {
    const label = fixture.nativeElement.querySelector(
      '#hsg-mediascout-dialog-title',
    ) as HTMLElement;
    const iframe = fixture.nativeElement.querySelector(
      'iframe',
    ) as HTMLIFrameElement;
    const expectedTitle = 'Map showing the location of the book in the library';

    expect(label.hidden).toBeTrue();
    expect(label.textContent?.trim()).toBe(expectedTitle);
    expect(fixture.nativeElement.querySelector('h2')).toBeNull();
    expect(iframe.title).toBe(expectedTitle);
    expect(iframe.src).toBe('https://example.test/mediascout');

    translation.next('Standortanzeige des Buches in der Bibliothek');
    fixture.detectChanges();

    expect(label.textContent?.trim()).toBe(
      'Standortanzeige des Buches in der Bibliothek',
    );
    expect(iframe.title).toBe('Standortanzeige des Buches in der Bibliothek');
  });

  it('closes the dialog when the close button is clicked', () => {
    const closeButton = fixture.nativeElement.querySelector(
      '.hsg-mediascout-close-button',
    ) as HTMLButtonElement;

    closeButton.click();

    expect(dialogRef.close).toHaveBeenCalledOnceWith();
  });
});
