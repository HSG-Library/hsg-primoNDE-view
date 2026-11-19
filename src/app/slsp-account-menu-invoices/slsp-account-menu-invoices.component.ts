import { Component, ElementRef, NgZone, inject } from '@angular/core';
import { Subscription } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { SHELL_ROUTER } from '../injection-tokens';

const LABEL_KEY = 'customized.account.invoices';

// the invoices tab rides on the overview route, see slsp-invoices.component.ts
const INVOICES_PARAM = 'invoices';

@Component({
  selector: 'custom-slsp-account-menu-invoices',
  standalone: true,
  imports: [],
  templateUrl: './slsp-account-menu-invoices.component.html',
  styleUrl: './slsp-account-menu-invoices.component.scss'
})
export class SlspAccountMenuInvoicesComponent {
  private el = inject(ElementRef<HTMLElement>);
  private translate = inject(TranslateService);
  private router = inject(SHELL_ROUTER);
  private zone = inject(NgZone);

  private subscriptions = new Subscription();
  private menuObserver?: MutationObserver;
  private label = '';

  /**
   * The shell runs on its own Angular instance, so neither its navigations nor its
   * re-renders trigger change detection here. Both are watched explicitly: the observer
   * covers the menu being rebuilt (breakpoint changes), the router covers the highlight.
   */
  ngOnInit() {
    this.subscriptions.add(this.translate.stream(LABEL_KEY).subscribe((translated: string) => {
      this.label = translated;
      this.syncMenuItem();
    }));
    this.subscriptions.add(this.router.events.subscribe(() => this.syncMenuItem()));

    const account = this.el.nativeElement.closest('nde-account');
    if (account) {
      // Outside the zone: the zone is shared with the shell, so every callback would run a
      // change detection of the whole page. Once that changes the request list, the observer
      // fires again and the page freezes in an endless loop (accounts with requests).
      this.zone.runOutsideAngular(() => {
        this.menuObserver = new MutationObserver(() => this.syncMenuItem());
        this.menuObserver.observe(account, { childList: true, subtree: true });
      });
    }
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
    this.menuObserver?.disconnect();
  }

  private syncMenuItem() {
    if (!this.label) {
      return;
    }

    const link = document.querySelector('.account-menu-container a[data-qa="account-menu-invoices"]');
    if (link) {
      this.updateMenuItem(link);
      return;
    }

    const finesItem = document.querySelector('.account-menu-container a[data-qa="account-menu-fines"]')?.closest('li');
    if (finesItem?.parentNode) {
      finesItem.parentNode.insertBefore(this.createMenuItem(finesItem), finesItem.nextSibling);
    }
  }

  /** keeps label, link and highlight in sync with the language and the current route */
  private updateMenuItem(link: Element) {
    const title = link.querySelector('.menu-option-title');
    if (title && title.textContent !== this.label) {
      title.textContent = this.label;
      link.setAttribute('aria-label', this.label);
    }

    const href = this.invoicesHref();
    if (link.getAttribute('href') !== href) {
      link.setAttribute('href', href);
    }

    // NDE keeps the overview entry selected as well, that one is unhighlighted in custom.css
    const invoicesMode = this.isInvoicesMode();
    link.classList.toggle('active-link', invoicesMode);
    if (invoicesMode) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  }

  /**
   * The menu markup carries build specific _ngcontent attributes, so the fines entry
   * is cloned instead of rebuilt to keep the NDE styling and the accountFines icon.
   */
  private createMenuItem(finesItem: HTMLLIElement): HTMLLIElement {
    const item = finesItem.cloneNode(true) as HTMLLIElement;

    const link = item.querySelector('a');
    if (link) {
      link.setAttribute('data-qa', 'account-menu-invoices');
      link.setAttribute('aria-label', this.label);
      link.setAttribute('href', this.invoicesHref());
      link.removeAttribute('routerlinkactive');
      link.classList.remove('active-link');
      // the clone is plain DOM, so the routing of the NDE entries has to be done by hand
      link.addEventListener('click', event => {
        event.preventDefault();
        // the entry may be created from the observer, outside the zone, see ngOnInit()
        this.zone.run(() => this.router.navigateByUrl(`/account/overview?${this.invoicesQuery()}`));
      });
    }

    // the fines icon carries a badge with the open amount
    const icon = item.querySelector('mat-icon');
    if (icon) {
      icon.querySelector('.mat-badge-content')?.remove();
      Array.from(icon.classList)
        .filter(cssClass => cssClass.startsWith('mat-badge') || cssClass.startsWith('account-badge'))
        .forEach(cssClass => icon.classList.remove(cssClass));
    }

    // the fines entry renders label and amount, the invoices entry only needs the label
    const label = item.querySelector('.mdc-button__label');
    const title = label?.querySelector('.menu-option-title');
    if (label && title) {
      title.textContent = this.label;
      label.replaceChildren(title);
    }

    return item;
  }

  private isInvoicesMode(): boolean {
    return new URLSearchParams(window.location.search).get(INVOICES_PARAM) === 'true';
  }

  /** href for opening the tab in a new tab, the router handles the regular click */
  private invoicesHref(): string {
    return `${window.location.pathname.replace(/[^/]+$/, 'overview')}?${this.invoicesQuery()}`;
  }

  private invoicesQuery(): string {
    const params = new URLSearchParams({
      ...this.router.parseUrl(this.router.url).queryParams,
      [INVOICES_PARAM]: 'true'
    });
    return params.toString();
  }
}
