import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';

import { HsgStoreService } from '../services/hsg-store.service';
import { HsgMediascoutDialogComponent } from './hsg-mediascout-dialog/hsg-mediascout-dialog.component';
import { HsgMediascoutComponent } from './hsg-mediascout.component';

describe('HsgMediascoutComponent', () => {
  let fixture: ComponentFixture<HsgMediascoutComponent>;
  let getItElement: HTMLElement;
  let locateButton: HTMLButtonElement;
  let dialog: jasmine.SpyObj<MatDialog>;
  let stackMapUrl: jasmine.Spy;

  beforeEach(async () => {
    dialog = jasmine.createSpyObj<MatDialog>('MatDialog', ['open']);
    stackMapUrl = jasmine.createSpy('stackMapUrl');

    await TestBed.configureTestingModule({
      imports: [HsgMediascoutComponent],
      providers: [
        { provide: MatDialog, useValue: dialog },
        { provide: HsgStoreService, useValue: { stackMapUrl } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HsgMediascoutComponent);
    getItElement = document.createElement('nde-get-it');
    getItElement.appendChild(fixture.nativeElement);
    locateButton = document.createElement('button');
    locateButton.className = 'getit-locate-button';
    getItElement.appendChild(locateButton);
    document.body.appendChild(getItElement);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    getItElement.remove();
  });

  it('opens the dialog for a Locate click with a secure URL and accessible label', () => {
    stackMapUrl.and.returnValue('http://example.test/mediascout');
    locateButton.click();

    expect(dialog.open).toHaveBeenCalledOnceWith(
      HsgMediascoutDialogComponent,
      jasmine.objectContaining({
        data: { url: 'https://example.test/mediascout' },
        ariaLabelledBy: 'hsg-mediascout-dialog-title',
      }),
    );
  });

  it('opens the dialog when Enter is pressed on Locate', () => {
    stackMapUrl.and.returnValue('https://example.test/mediascout');
    locateButton.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        cancelable: true,
      }),
    );

    expect(dialog.open).toHaveBeenCalledOnceWith(
      HsgMediascoutDialogComponent,
      jasmine.objectContaining({
        data: { url: 'https://example.test/mediascout' },
      }),
    );
  });

  it('leaves normal navigation unchanged when there is no map URL', () => {
    stackMapUrl.and.returnValue(null);
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });

    locateButton.dispatchEvent(event);

    expect(event.defaultPrevented).toBeFalse();
    expect(dialog.open).not.toHaveBeenCalled();
  });

  it('ignores other keys and clicks outside Locate', () => {
    stackMapUrl.and.returnValue('https://example.test/mediascout');
    locateButton.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }),
    );
    getItElement.click();

    expect(dialog.open).not.toHaveBeenCalled();
  });

  it('removes its event listeners on destruction', () => {
    stackMapUrl.and.returnValue('https://example.test/mediascout');
    fixture.destroy();
    locateButton.click();
    locateButton.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );

    expect(dialog.open).not.toHaveBeenCalled();
  });
});
