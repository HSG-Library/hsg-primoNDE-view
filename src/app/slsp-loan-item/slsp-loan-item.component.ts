/**
 * Handles DOM customizations for the loans list.
 * Problem: no original record exists for Rapido loans in Primo, only copies with a new MMS ID.
 *
 * - Identifies Rapido and ILL loans (barcode contains "RAPIDO" or "41SLSP") via the NgRx store.
 * - Disables the selection checkbox for each Rapido loan and replaces the title link with a span
 * - Observes the "select all" checkbox: when triggered, simulates a click on each
 *   temporarily re-enabled Rapido checkbox, so Angular Material deselects it in the store,
 *   then re-applies the disabled state and WCAG attributes.
 * - if there are only rapido loans, disables the "select all" checkbox to avoid confusion, since it won't select any loans.
*/

import { AfterViewInit, Component, DestroyRef, inject, OnDestroy, ViewEncapsulation } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { createFeatureSelector, createSelector, Store } from '@ngrx/store';
import { filter } from 'rxjs';

interface AccountState {
  loansList?: LoanItem[];
}

const selectAccount = createFeatureSelector<AccountState>('account');
const selectLoansList = createSelector(selectAccount, state => state?.loansList);

interface LoanItem {
  mmsid?: string;
  itembarcode?: string;
}

        
@Component({
  selector: 'custom-slsp-loan-item',
  standalone: true,
  encapsulation: ViewEncapsulation.None,  
  imports: [],
  templateUrl: './slsp-loan-item.component.html',
  styleUrls: ['./slsp-loan-item.component.scss']
})
export class SlspLoanItemComponent implements AfterViewInit, OnDestroy {
  private readonly destroyRef = inject(DestroyRef);
  private readonly store = inject(Store);
  private domUpdateTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private selectAllTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private reapplyDisabledTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private inputSelectAllCheckbox: HTMLInputElement | null = null;
  private selectAllChangeHandler: (() => void) | null = null;
  private rapidoMMSIds = new Set<string>();
  private clickInterceptors = new Map<Element, EventListener>();
  private allowProgrammaticClick = false;

  private readonly getLoansList$ = this.store.select(selectLoansList);

  ngAfterViewInit(): void {
    this.getLoansList$
      .pipe(
        filter((loans): loans is LoanItem[] => Array.isArray(loans)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(loans => {
        // Clear any existing timeout to avoid multiple updates
        if (this.domUpdateTimeoutId) {
          clearTimeout(this.domUpdateTimeoutId);
        }
        // postpone to next task in event loop (maybe DOM isn't ready yet)
        this.domUpdateTimeoutId = setTimeout(() => {
          this.domUpdateTimeoutId = null;
          this.applyRapidoLoanDomChanges(loans);
        }, 0);
      });
  }

  ngOnDestroy(): void {
    if (this.domUpdateTimeoutId) {
      clearTimeout(this.domUpdateTimeoutId);
      this.domUpdateTimeoutId = null;
    }
    if (this.selectAllTimeoutId) {
      clearTimeout(this.selectAllTimeoutId);
      this.selectAllTimeoutId = null;
    }
    if (this.reapplyDisabledTimeoutId) {
      clearTimeout(this.reapplyDisabledTimeoutId);
      this.reapplyDisabledTimeoutId = null;
    }
    this.clickInterceptors.forEach((handler, el) => {
      el.removeEventListener('click', handler, { capture: true });
    });
    this.clickInterceptors.clear();
    if (this.inputSelectAllCheckbox && this.selectAllChangeHandler) {
      this.inputSelectAllCheckbox.removeEventListener('change', this.selectAllChangeHandler);
      this.inputSelectAllCheckbox = null;
      this.selectAllChangeHandler = null;
    }
  }

  private applyRapidoLoanDomChanges(loans: LoanItem[]): void {
    this.rapidoMMSIds = new Set(
      loans
        .filter(loan => {
          const barcode = loan?.itembarcode?.toUpperCase() ?? '';
          return (barcode.includes('RAPIDO') || barcode.includes('41SLSP')) && !!loan?.mmsid;
        })
        .map(loan => loan.mmsid as string)
    );

    if (!this.rapidoMMSIds.size) {
      return;
    }

    const loansRoot = document.querySelector('nde-loans');
    if (!loansRoot) {
      return;
    }

    const loanTitleLinks = Array.from(
      loansRoot.querySelectorAll<HTMLAnchorElement>('.loan-title a[data-qa="loans-item-title"]')
    );

    loanTitleLinks.forEach(link => {
      const href = link.getAttribute('href') ?? '';
      const docid = this.extractDocId(href);

      if (!docid) {
        return;
      }

      if (!this.rapidoMMSIds.has(docid)) {
        return;
      }

      // set css class to nde-loan-item parent for hiding export options  
      const loanItem = link.closest('nde-loan-item');
      loanItem?.classList.add('slsp-rapido-loan');

      // disable checkbox for rapido loans
      this.disableRelatedSelectionCheckbox(loanItem);

      // replace link with span because there is nor record anymore for rapido loans
      this.replaceLinkWithSpan(link);

    });

    this.setupSelectAllListener(loans);
  }

  private extractDocId(href: string): string | null {
    const cleanedHref = href.replace(/&amp;/g, '&');
    try {
      const url = new URL(cleanedHref, window.location.origin);
      const docid = url.searchParams.get('docid');
      return docid?.replace(/^alma/i, '') ?? null;
    } catch {
      return null;
    }
  }

  private replaceLinkWithSpan(link: HTMLAnchorElement): void {
    const span = document.createElement('span');
    span.textContent = link.textContent ?? '';
    span.className = link.className;
    link.replaceWith(span);
  }

  // "Select All" checkbox
  private setupSelectAllListener(loans: LoanItem[]): void {
    const inputSelectAllCheckbox = document.querySelector<HTMLInputElement>(
      'input[aria-labelledby="main-checkbox-label"]'
    );

    if (!inputSelectAllCheckbox || inputSelectAllCheckbox === this.inputSelectAllCheckbox) {
      return;
    }

    // If there are only Rapido loans, disable the "select all" checkbox to avoid confusion, since it won't select any loans.
    if (this.rapidoMMSIds.size === loans.length) {
      const matSelectAllCheckbox = inputSelectAllCheckbox.closest('mat-checkbox');
      if (matSelectAllCheckbox) {
        matSelectAllCheckbox.classList.remove('mat-mdc-tooltip-trigger');
        matSelectAllCheckbox.classList.add('slsp-checkbox-disabled');
        matSelectAllCheckbox.setAttribute('aria-disabled', 'true');
        matSelectAllCheckbox.setAttribute('aria-hidden', 'true');
      }
      inputSelectAllCheckbox.disabled = true;
      inputSelectAllCheckbox.setAttribute('aria-disabled', 'true');
      inputSelectAllCheckbox.setAttribute('tabindex', '-1');
    }

    // Remove previous listener if the DOM element was replaced
    if (this.inputSelectAllCheckbox && this.selectAllChangeHandler) {
      this.inputSelectAllCheckbox.removeEventListener('change', this.selectAllChangeHandler);
    }

    this.inputSelectAllCheckbox = inputSelectAllCheckbox;
    this.selectAllChangeHandler = () => {
      if (this.selectAllTimeoutId) {
        clearTimeout(this.selectAllTimeoutId);
      }
      this.selectAllTimeoutId = setTimeout(() => {
        this.selectAllTimeoutId = null;
        this.unselectRapidoCheckboxes();
      }, 0);
    };
    this.inputSelectAllCheckbox.addEventListener('change', this.selectAllChangeHandler);
  }

  // Remove selection from disabled checkboxes after "select all" is clicked
  private unselectRapidoCheckboxes(): void {
    const loansRoot = document.querySelector('nde-loans');
    if (!loansRoot) {
      return;
    }

    const disabledMatCheckboxes = Array.from(
      loansRoot.querySelectorAll<HTMLElement>('mat-checkbox.slsp-checkbox-disabled')
    );

    let deselectedCount = 0;
    disabledMatCheckboxes.forEach(matCheckbox => {
      const input = matCheckbox.querySelector<HTMLInputElement>('input[type="checkbox"]');
      if (!input?.checked) {
        return;
      }
      // Temporarily enable so Angular Material processes the click and updates the store
      input.removeAttribute('disabled');
      input.removeAttribute('aria-disabled');
      this.allowProgrammaticClick = true;
      input.click();
      this.allowProgrammaticClick = false;
      deselectedCount++;
    });

    if (deselectedCount === 0) {
      return;
    }

    // Re-apply disabled + WCAG after Angular change detection has run
    if (this.reapplyDisabledTimeoutId) {
      clearTimeout(this.reapplyDisabledTimeoutId);
    }
    this.reapplyDisabledTimeoutId = setTimeout(() => {
      this.reapplyDisabledTimeoutId = null;
      disabledMatCheckboxes.forEach(matCheckbox => {
        const input = matCheckbox.querySelector<HTMLInputElement>('input[type="checkbox"]');

        // Ensure unchecked
        matCheckbox.classList.remove('mat-mdc-checkbox-checked');
        if (input) {
          input.classList.remove('mdc-checkbox--selected');
          input.checked = false;
        }

        // Re-apply visual disabled + WCAG
        matCheckbox.classList.add('slsp-checkbox-disabled');
        matCheckbox.setAttribute('aria-disabled', 'true');
        matCheckbox.classList.remove('mat-mdc-tooltip-trigger');
        if (input) {
          input.disabled = true;
          input.setAttribute('aria-disabled', 'true');
          input.setAttribute('tabindex', '-1');
        }
      });
    }, 0);
  }

  private disableRelatedSelectionCheckbox(loanItem: Element | null): void {
    if (!loanItem) {
      return;
    }

    const accountSectionItem = loanItem.closest('.account-section-item');
    if (!accountSectionItem) {
      return;
    }

    const checkboxInput = accountSectionItem.querySelector<HTMLInputElement>('mat-checkbox input[type="checkbox"]');
    if (!checkboxInput) {
      return;
    }

    checkboxInput.disabled = true;
    checkboxInput.setAttribute('aria-disabled', 'true');

    const matCheckbox = checkboxInput.closest('mat-checkbox');
    matCheckbox?.classList.add('slsp-checkbox-disabled');
    matCheckbox?.setAttribute('aria-disabled', 'true');
    // Hide from AT: mat-checkbox has role=checkbox (interactive), which causes NVDA to
    // announce the loan as "activatable". aria-hidden removes it from the accessibility
    // tree entirely; the title span's aria-description conveys the Rapido context instead.
    matCheckbox?.setAttribute('aria-hidden', 'true');
    matCheckbox?.removeAttribute('aria-describedby');
    matCheckbox?.removeAttribute('cdk-describedby-host');
    matCheckbox?.classList.remove('mat-mdc-tooltip-trigger');

    checkboxInput.setAttribute('tabindex', '-1');

    // Block AT (e.g. NVDA) from activating the checkbox via synthetic click events.
    // capture:true ensures this fires before Angular Material's bubble-phase handler.
    if (matCheckbox && !this.clickInterceptors.has(matCheckbox)) {
      const preventClick = (e: Event) => {
        if (this.allowProgrammaticClick) {
          return;
        }
        e.preventDefault();
        e.stopImmediatePropagation();
      };
      matCheckbox.addEventListener('click', preventClick, { capture: true });
      this.clickInterceptors.set(matCheckbox, preventClick);
    }
  }

}
