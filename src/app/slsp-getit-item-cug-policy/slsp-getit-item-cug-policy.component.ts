// Examples: 991002314815905520 or 997815790105520 
// They have an item policy for HPH-PHSG Staff, HPH-PHSG Student, HPH-PHSG Exlp
// general policy:71; cug policy:86

// For each item, `itemcategoryname` and `itempolicy` are passed to the frontend as part of the item object.
// `itemcategoryname` is empty if there is no CUG policy.`itempolicy` is the `normal` policy.
// It is listed in the right-hand column of the item table.
// Even if there is a specific item policy for CUGs, the `itempolicy` property still contains the general policy.
// However, the `itemcategoryname` property contains the language-specific value of the specific policy.
// This is located in the second column of the `item` table.
// Out of the box (OOTB), the general and specific CUG item policies exist side by side.
// This component sets the general policy to `display:none` if a specific CUG policy exists (itemcategoryname is not empty).
// To do this, the last “.getit-items-brief-property” is identified.

// This component is initialized only when user opensitems list ("Pick up on site" - "View Items") or item.

import { AfterViewInit, Component, DestroyRef, ElementRef, inject, Input, OnDestroy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import { catchError, distinctUntilChanged, EMPTY, map, tap } from 'rxjs';

@Component({
  selector: 'custom-slsp-getit-item-cug-policy',
  standalone: true,
  imports: [],
  templateUrl: './slsp-getit-item-cug-policy.component.html',
  styleUrls: ['./slsp-getit-item-cug-policy.component.scss']
})
export class SlspGetitItemCugPolicyComponent implements AfterViewInit, OnDestroy {
  @Input() hostComponent: any = {};

  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly store = inject(Store);
  private readonly destroyRef = inject(DestroyRef);
  private readonly slspUserGroups = [
    'GUEST', '01', '02', '03', '04', '05', '06', '11', '12',
    '13', '14', '15', '16', '17', '18', '91', '92', '98', '99', 'STAFF'
  ];
  private mutationObserver?: MutationObserver;
  private itemPolicyHidden = false;

  ngAfterViewInit(): void {
    this.store.pipe(
      map(state => state?.user?.decodedJwt?.userGroup),
      distinctUntilChanged(),
      tap(userGroup => this.handleUserGroup(userGroup)),
      catchError((error: unknown) => {
        console.error('SlspGetitItemCugPolicyComponent ngAfterViewInit store stream', error);
        return EMPTY;
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe();
  }

  private handleUserGroup(userGroup: unknown): void {
    // check for slsp patron user groups
    // https://slsp.atlassian.net/wiki/spaces/AlmaPrimoVE/pages/1155006474/User+Groups+for+Patron+Users+in+Alma
    if (typeof userGroup === 'string' && this.slspUserGroups.includes(userGroup)) {
      this.stopMutationObserver();
      return;
    }

    // is there no itemcategoryname (no CUG special policy, only itempolicy)
    if (typeof this.hostComponent?.item?.itemcategoryname !== 'string' ||
        !this.hostComponent.item.itemcategoryname.trim()) {
      this.stopMutationObserver();
      return;
    }
    // there is an itemcategoryname (CUG special policy applies)
    this.startMutationObserver();
  }

  ngOnDestroy(): void {
    this.stopMutationObserver();
  }

  private startMutationObserver(): void {
    if (this.mutationObserver || this.itemPolicyHidden) {
      return;
    }

    // find the closest location item element
    const locationItem = this.elementRef.nativeElement.closest('nde-location-item');
    if (!locationItem) {
      return;
    }

    try {
      this.mutationObserver = new MutationObserver(mutations => {
        try {
          const hasBriefPropertyChange = mutations.some(mutation =>
            Array.from(mutation.addedNodes).some(node =>
              node instanceof Element &&
              (
                node.matches('.getit-items-brief-property') ||
                node.querySelector('.getit-items-brief-property')
              )
            )
          );

          if (hasBriefPropertyChange) {
            this.hideItemPolicyProperty(locationItem);
          }
        } catch (error: unknown) {
          console.error('SlspGetitItemCugPolicyComponent: MutationObserver callback', error);
          this.stopMutationObserver();
        }
      });

      this.mutationObserver.observe(locationItem, {
        childList: true,
        subtree: true
      });

      this.hideItemPolicyProperty(locationItem);
    } catch (error: unknown) {
      console.error('SlspGetitItemCugPolicyComponent: startMutationObserver', error);
      this.stopMutationObserver();
    }
  }

  private stopMutationObserver(): void {
    const observer = this.mutationObserver;
    this.mutationObserver = undefined;
    observer?.disconnect();
  }

  private hideItemPolicyProperty(locationItem: Element): void {
    const properties = locationItem.querySelectorAll<HTMLElement>(
      '.location-content > .getit-items-brief-property'
    );
    const lastProperty = properties.item(properties.length - 1);

    if (!lastProperty) {
      return;
    }

    lastProperty.style.display = 'none';
    this.itemPolicyHidden = true;
    this.stopMutationObserver();
  }

}
