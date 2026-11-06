import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { TranslateModule } from '@ngx-translate/core';

import { HsgReportBrokenLinkDialogComponent } from './hsg-report-broken-link-dialog.component';
import { buildReport } from '../hsg-report-broken-link.model';

describe('HsgReportBrokenLinkDialogComponent', () => {
  let component: HsgReportBrokenLinkDialogComponent;
  let dialogRef: jasmine.SpyObj<
    MatDialogRef<HsgReportBrokenLinkDialogComponent>
  >;

  beforeEach(async () => {
    dialogRef = jasmine.createSpyObj('MatDialogRef', ['close']);
    await TestBed.configureTestingModule({
      imports: [
        HsgReportBrokenLinkDialogComponent,
        TranslateModule.forRoot(),
        NoopAnimationsModule,
      ],
      providers: [
        { provide: MatDialogRef, useValue: dialogRef },
        {
          provide: MAT_DIALOG_DATA,
          useValue: { report: buildReport({}, false) },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(HsgReportBrokenLinkDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('asks for confirmation without contact email', () => {
    component.comment.set('Link führt ins Leere');
    component.send();
    expect(component.confirmNoContact()).toBeTrue();
    expect(dialogRef.close).not.toHaveBeenCalled();

    component.send();
    expect(dialogRef.close).toHaveBeenCalledWith({
      comment: 'Link führt ins Leere',
      contact: '',
    });
  });

  it('sends directly with contact email', () => {
    component.contact.set('name@example.com');
    component.send();
    expect(dialogRef.close).toHaveBeenCalledWith({
      comment: '',
      contact: 'name@example.com',
    });
  });
});
