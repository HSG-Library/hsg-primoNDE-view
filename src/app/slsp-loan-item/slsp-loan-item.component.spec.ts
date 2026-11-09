import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { SlspLoanItemComponent } from './slsp-loan-item.component';

describe('SlspLoanItemComponent', () => {
  let component: SlspLoanItemComponent;
  let fixture: ComponentFixture<SlspLoanItemComponent>;
  let testHost: HTMLDivElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspLoanItemComponent],
      providers: [
        provideMockStore({
          initialState: {
            account: {
              loansList: []
            }
          }
        })
      ]
    })
    .compileComponents();

    testHost = document.createElement('div');
    document.body.appendChild(testHost);
    fixture = TestBed.createComponent(SlspLoanItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    testHost.remove();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('adds rapido class, replaces title link and disables checkbox for matching rapido loan', () => {
    testHost.innerHTML = `
      <nde-loans>
        <div class="account-section-item">
          <mat-checkbox class="mat-mdc-tooltip-trigger"
                        aria-describedby="cdk-describedby-message-ng-1-15"
                        cdk-describedby-host="ng-1">
            <input type="checkbox"
                   tabindex="0"
                   aria-label="Aktivieren, um den Datensatz auszuwählen: Titel A" />
          </mat-checkbox>
          <nde-loan-item>
            <div class="loan-title">
              <a data-qa="loans-item-title" href="/fulldisplay?docid=alma12345&amp;lang=de">Titel A</a>
            </div>
          </nde-loan-item>
        </div>
      </nde-loans>
    `;

    (component as any).applyRapidoLoanDomChanges([
      { mmsid: '12345', itembarcode: 'rapido-001' }
    ]);

    const loanItem = document.querySelector('nde-loan-item');
    const link = document.querySelector('.loan-title a[data-qa="loans-item-title"]');
    const replacementSpan = document.querySelector('.loan-title span');
    const checkboxInput = document.querySelector<HTMLInputElement>('mat-checkbox input[type="checkbox"]');
    const matCheckbox = document.querySelector('mat-checkbox');

    expect(loanItem?.classList.contains('slsp-rapido-loan')).toBeTrue();
    expect(link).toBeNull();
    expect(replacementSpan?.textContent?.trim()).toBe('Titel A');

    // checkbox input disabled state
    expect(checkboxInput?.disabled).toBeTrue();
    expect(checkboxInput?.getAttribute('aria-disabled')).toBe('true');
    expect(checkboxInput?.getAttribute('tabindex')).toBe('-1');

    // mat-checkbox host tooltip suppression + AT hiding
    expect(matCheckbox?.classList.contains('slsp-checkbox-disabled')).toBeTrue();
    expect(matCheckbox?.getAttribute('aria-disabled')).toBe('true');
    expect(matCheckbox?.getAttribute('aria-hidden')).toBe('true');
    expect(matCheckbox?.classList.contains('mat-mdc-tooltip-trigger')).toBeFalse();
    expect(matCheckbox?.hasAttribute('aria-describedby')).toBeFalse();
    expect(matCheckbox?.hasAttribute('cdk-describedby-host')).toBeFalse();
  });

  it('does not mutate DOM when no matching mmsid exists', () => {
    testHost.innerHTML = `
      <nde-loans>
        <div class="account-section-item">
          <mat-checkbox>
            <input type="checkbox" />
          </mat-checkbox>
          <nde-loan-item>
            <div class="loan-title">
              <a data-qa="loans-item-title" href="/fulldisplay?docid=alma99999&amp;lang=de">Titel B</a>
            </div>
          </nde-loan-item>
        </div>
      </nde-loans>
    `;

    (component as any).applyRapidoLoanDomChanges([
      { mmsid: '12345', itembarcode: 'RAPIDO-001' }
    ]);

    const loanItem = document.querySelector('nde-loan-item');
    const link = document.querySelector('.loan-title a[data-qa="loans-item-title"]');
    const checkboxInput = document.querySelector<HTMLInputElement>('mat-checkbox input[type="checkbox"]');

    expect(loanItem?.classList.contains('slsp-rapido-loan')).toBeFalse();
    expect(link).not.toBeNull();
    expect(checkboxInput?.disabled).toBeFalse();
  });

  it('extractDocId handles escaped ampersands', () => {
    const docid = (component as any).extractDocId('/fulldisplay?docid=alma12345&amp;lang=de');
    expect(docid).toBe('12345');
  });

  it('clears pending timeout in ngOnDestroy to avoid delayed DOM mutation after destroy', () => {
    const clearTimeoutSpy = spyOn(window, 'clearTimeout').and.callThrough();
    const timeoutId = 42 as unknown as ReturnType<typeof setTimeout>;

    (component as any).domUpdateTimeoutId = timeoutId;
    component.ngOnDestroy();

    expect(clearTimeoutSpy).toHaveBeenCalledWith(timeoutId);
    expect((component as any).domUpdateTimeoutId).toBeNull();
  });


  it('does not mutate DOM when nde-loans is absent', () => {
    // no nde-loans in testHost
    testHost.innerHTML = '';

    (component as any).applyRapidoLoanDomChanges([
      { mmsid: '12345', itembarcode: 'RAPIDO-001' }
    ]);

    // nothing to assert on DOM — method must not throw
    expect(document.querySelector('nde-loans')).toBeNull();
  });


  it('does not mutate DOM when no loans have a Rapido barcode', () => {
    testHost.innerHTML = `
      <nde-loans>
        <nde-loan-item>
          <div class="loan-title">
            <a data-qa="loans-item-title" href="/fulldisplay?docid=alma12345">Titel C</a>
          </div>
        </nde-loan-item>
      </nde-loans>
    `;

    (component as any).applyRapidoLoanDomChanges([
      { mmsid: '12345', itembarcode: 'NORMAL-001' }
    ]);

    const link = testHost.querySelector('.loan-title a[data-qa="loans-item-title"]');
    expect(link).not.toBeNull();
  });


  it('matches loans identified by the 41SLSP barcode prefix', () => {
    testHost.innerHTML = `
      <nde-loans>
        <div class="account-section-item">
          <mat-checkbox>
            <input type="checkbox" tabindex="0" aria-label="Titel D" />
          </mat-checkbox>
          <nde-loan-item>
            <div class="loan-title">
              <a data-qa="loans-item-title" href="/fulldisplay?docid=alma99999">Titel D</a>
            </div>
          </nde-loan-item>
        </div>
      </nde-loans>
    `;

    (component as any).applyRapidoLoanDomChanges([
      { mmsid: '99999', itembarcode: '41SLSP_NETWORK' }
    ]);

    const loanItem = testHost.querySelector('nde-loan-item');
    expect(loanItem?.classList.contains('slsp-rapido-loan')).toBeTrue();
    expect(testHost.querySelector('.loan-title a')).toBeNull();
    expect(testHost.querySelector('.loan-title span')?.textContent?.trim()).toBe('Titel D');
  });


  it('extractDocId returns null for an unparseable URL', () => {
    const docid = (component as any).extractDocId('not a valid url at all :::');
    expect(docid).toBeNull();
  });


  it('registers change listener on "select all" checkbox when Rapido loans are present', () => {
    testHost.innerHTML = `
      <nde-loans>
        <input type="checkbox" aria-labelledby="main-checkbox-label" />
        <div class="account-section-item">
          <mat-checkbox>
            <input type="checkbox" tabindex="0" />
          </mat-checkbox>
          <nde-loan-item>
            <div class="loan-title">
              <a data-qa="loans-item-title" href="/fulldisplay?docid=alma12345">Titel</a>
            </div>
          </nde-loan-item>
        </div>
      </nde-loans>
    `;

    const selectAllInput = testHost.querySelector<HTMLInputElement>('input[aria-labelledby="main-checkbox-label"]')!;
    const addEventSpy = spyOn(selectAllInput, 'addEventListener').and.callThrough();

    (component as any).applyRapidoLoanDomChanges([
      { mmsid: '12345', itembarcode: 'RAPIDO-001' }
    ]);

    expect(addEventSpy).toHaveBeenCalledWith('change', jasmine.any(Function));
    expect((component as any).selectAllCheckbox).toBe(selectAllInput);
  });


  it('does not re-register listener when called again with same select-all element', () => {
    testHost.innerHTML = `
      <nde-loans>
        <input type="checkbox" aria-labelledby="main-checkbox-label" />
        <div class="account-section-item">
          <mat-checkbox>
            <input type="checkbox" tabindex="0" />
          </mat-checkbox>
          <nde-loan-item>
            <div class="loan-title">
              <a data-qa="loans-item-title" href="/fulldisplay?docid=alma12345">Titel</a>
            </div>
          </nde-loan-item>
        </div>
      </nde-loans>
    `;

    const loans = [{ mmsid: '12345', itembarcode: 'RAPIDO-001' }];
    (component as any).applyRapidoLoanDomChanges(loans);

    const selectAllInput = testHost.querySelector<HTMLInputElement>('input[aria-labelledby="main-checkbox-label"]')!;
    const addEventSpy = spyOn(selectAllInput, 'addEventListener').and.callThrough();

    // second call — same element must not get a second listener
    (component as any).applyRapidoLoanDomChanges(loans);

    expect(addEventSpy).not.toHaveBeenCalled();
  });


  it('unselectRapidoCheckboxes: clicks checked disabled checkboxes and re-applies disabled + WCAG state', fakeAsync(() => {
    testHost.innerHTML = `
      <nde-loans>
        <mat-checkbox class="slsp-checkbox-disabled">
          <input type="checkbox" />
        </mat-checkbox>
      </nde-loans>
    `;

    const input = testHost.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    input.checked = true;
    input.disabled = true;

    const clickSpy = spyOn(input, 'click').and.callFake(() => { input.checked = false; });

    (component as any).unselectRapidoCheckboxes();

    // click must have been called once after temporarily enabling
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(input.disabled).toBeFalse();

    tick(0); // flush inner setTimeout

    expect(input.checked).toBeFalse();
    expect(input.disabled).toBeTrue();
    expect(input.getAttribute('aria-disabled')).toBe('true');
    expect(input.getAttribute('tabindex')).toBe('-1');

    const matCheckbox = testHost.querySelector<HTMLElement>('mat-checkbox')!;
    expect(matCheckbox.classList.contains('slsp-checkbox-disabled')).toBeTrue();
    expect(matCheckbox.getAttribute('aria-disabled')).toBe('true');
    expect(matCheckbox.classList.contains('mat-mdc-tooltip-trigger')).toBeFalse();
  }));


  it('unselectRapidoCheckboxes: skips unchecked disabled checkboxes', fakeAsync(() => {
    testHost.innerHTML = `
      <nde-loans>
        <mat-checkbox class="slsp-checkbox-disabled">
          <input type="checkbox" />
        </mat-checkbox>
      </nde-loans>
    `;

    const input = testHost.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    input.checked = false;
    const clickSpy = spyOn(input, 'click');

    (component as any).unselectRapidoCheckboxes();
    tick(0);

    expect(clickSpy).not.toHaveBeenCalled();
  }));


  it('ngOnDestroy removes the "select all" change listener and clears references', () => {
    testHost.innerHTML = `
      <nde-loans>
        <input type="checkbox" aria-labelledby="main-checkbox-label" />
        <div class="account-section-item">
          <mat-checkbox>
            <input type="checkbox" tabindex="0" />
          </mat-checkbox>
          <nde-loan-item>
            <div class="loan-title">
              <a data-qa="loans-item-title" href="/fulldisplay?docid=alma12345">Titel</a>
            </div>
          </nde-loan-item>
        </div>
      </nde-loans>
    `;

    (component as any).applyRapidoLoanDomChanges([
      { mmsid: '12345', itembarcode: 'RAPIDO-001' }
    ]);

    const storedCheckbox = (component as any).selectAllCheckbox as HTMLInputElement;
    const removeEventSpy = spyOn(storedCheckbox, 'removeEventListener').and.callThrough();

    component.ngOnDestroy();

    expect(removeEventSpy).toHaveBeenCalledWith('change', jasmine.any(Function));
    expect((component as any).selectAllCheckbox).toBeNull();
    expect((component as any).selectAllChangeHandler).toBeNull();
  });
});
