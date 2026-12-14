import { ApplicationRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { TranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';
import { HsgMediascout } from './hsg-mediascout';
import { HsgStoreService } from '../services/hsg-store.service';

describe('HsgMediascout', () => {
  let component: HsgMediascout;
  let fixture: ComponentFixture<HsgMediascout>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HsgMediascout],
      providers: [
        {
          provide: MatDialog,
          useValue: jasmine.createSpyObj('MatDialog', ['open']),
        },
        { provide: HsgStoreService, useValue: { stackMapUrl: () => null } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HsgMediascout);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('HsgMediascout dialog accessibility', () => {
    let fixture: ComponentFixture<HsgMediascout>;
    let getItElement: HTMLElement;
    let dialog: MatDialog;
    let translation: BehaviorSubject<string>;

    beforeEach(async () => {
      translation = new BehaviorSubject(
        'Map showing the book on the library shelf',
      );

      await TestBed.configureTestingModule({
        imports: [HsgMediascout, NoopAnimationsModule],
        providers: [
          {
            provide: HsgStoreService,
            useValue: { stackMapUrl: () => 'about:blank' },
          },
          { provide: TranslateService, useValue: { stream: () => translation } },
        ],
      }).compileComponents();

      fixture = TestBed.createComponent(HsgMediascout);
      getItElement = document.createElement('nde-get-it');
      getItElement.appendChild(fixture.nativeElement);
      document.body.appendChild(getItElement);
      fixture.detectChanges();
      dialog = TestBed.inject(MatDialog);
    });

    afterEach(() => {
      dialog.closeAll();
      fixture.destroy();
      getItElement.remove();
    });

    it('names the dialog and map without displaying a heading', () => {
      const locateButton = document.createElement('button');
      locateButton.className = 'getit-locate-button';
      getItElement.appendChild(locateButton);
      locateButton.click();
      fixture.detectChanges();

      const dialogContainer = document.querySelector('mat-dialog-container');
      expect(dialogContainer).not.toBeNull();
      const labelId = dialogContainer?.getAttribute('aria-labelledby');
      expect(labelId).toBe('hsg-mediascout-dialog-title');

      const label = document.getElementById('hsg-mediascout-dialog-title');
      const iframe = dialogContainer?.querySelector('iframe');
      expect(label?.hidden).toBeTrue();
      expect(label?.textContent?.trim()).toBe(
        'Map showing the location of the book in the library',
      );
      expect(dialogContainer?.querySelector('h2')).toBeNull();
      expect(iframe?.title).toBe('Map showing the location of the book in the library');

      translation.next('Standortanzeige des Buches in der Bibliothek');
      TestBed.inject(ApplicationRef).tick();
      expect(label?.textContent?.trim()).toBe(
        'Standortanzeige des Buches in der Bibliothek',
      );
      expect(iframe?.title).toBe('Standortanzeige des Buches in der Bibliothek');
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
