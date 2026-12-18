/**
 * Handles DOM customizations for the loans list.
 * Problem: no original record exists for Rapido loans in Primo, only copies with a new MMS ID.
 *
 * - Identifies Rapido and ILL loans (barcode contains "RAPIDO" or "41SLSP") via the NgRx store.
 * - Replaces the title link with a span
 * - Hides export options of rapido loans
 * 
*/

import { AfterViewInit, Component, DestroyRef, inject, OnDestroy, ViewEncapsulation } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { createFeatureSelector, createSelector, Store } from '@ngrx/store';
import { filter } from 'rxjs';


interface LoanItem {
  mmsid?: string;
  itembarcode?: string;
}
interface AccountState {
  loansList?: LoanItem[];
}

const selectAccount = createFeatureSelector<AccountState>('account');
const selectLoansList = createSelector(selectAccount, state => state?.loansList);

        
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
  private rapidoMMSIds = new Set<string>();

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
        // Postpone to the next task in the event loop (the DOM may not be ready yet); coalesce rapid store updates and apply the latest loans.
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
  }

  private applyRapidoLoanDomChanges(loans: LoanItem[]): void {
    // Set of MMS IDs of rapido loans only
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

    // Find all loan title links 
    const loanTitleLinks = Array.from(
      loansRoot.querySelectorAll<HTMLAnchorElement>('.loan-title a[data-qa="loans-item-title"]')
    );

    // Iterate over each loan title link and apply changes for rapido loans
    loanTitleLinks.forEach(link => {
      const href = link.getAttribute('href') ?? '';
      const docid = this.extractDocId(href);

      if (!docid) {
        return;
      }
      // filter rapido loans by checking if the docid is in the rapidoMMSIds set
      if (!this.rapidoMMSIds.has(docid)) {
        return;
      }

      // set css class to nde-loan-item parent for hiding export options  
      const loanItem = link.closest('nde-loan-item');
      loanItem?.classList.add('slsp-rapido-loan');

      // replace link with span because there is nor record anymore for rapido loans
      this.replaceLinkWithSpan(link);
    });

  }

  // Extract the docid parameter from a loan item link's href attribute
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

  // Replace a loan title link with a span element to indicate there is no record for rapido loans
  private replaceLinkWithSpan(link: HTMLAnchorElement): void {
    const span = document.createElement('span');
    span.textContent = link.textContent ?? '';
    span.className = link.className;
    link.replaceWith(span);
  }

}
