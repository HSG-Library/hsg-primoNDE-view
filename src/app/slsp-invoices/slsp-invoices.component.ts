import { ChangeDetectorRef, Component, ElementRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { TranslateService } from '@ngx-translate/core';
import { Store } from '@ngrx/store';
import { Subscription, TimeoutError, filter, take, timeout } from 'rxjs';
import { SHELL_ROUTER } from '../injection-tokens';

// hides the overview page, the rule lives in assets/css/custom.css and is also set by custom.js
const INVOICES_MODE_CLASS = 'slsp-invoices-mode';

const INVOICES_ORIGIN = 'https://invproxy.swisscovery.network';
const INVOICES_URL = `${INVOICES_ORIGIN}/jrpc/slsp/getInvoices`;

const LABELS = {
  title: 'customized.account.invoices',
  loading: 'customized.account.invoices.loading',
  empty: 'customized.account.invoices.empty',
  error: 'customized.account.invoices.error',
  document: 'customized.account.invoices.document',
  number: 'customized.account.invoices.column.number',
  date: 'customized.account.invoices.column.date',
  amount: 'customized.account.invoices.column.amount',
  state: 'customized.account.invoices.column.state'
};

// the api returns the status in german only, so it is translated through a label per value
const STATE_LABEL_PREFIX = 'customized.account.invoices.state.';

function stateLabelKey(state: string): string {
  const name = state.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
  return `${STATE_LABEL_PREFIX}${name}`;
}

// A patron who never had an invoice does not exist in the invoice system, which answers
// with 400 and this message instead of an empty list. That is not an error for us.
// errorMessage of the response is translated by the api, col_messageParams is not, and
// abbreviation is GeneralError for any kind of error, so the parameters are matched.
const UNKNOWN_PATRON_MESSAGE = 'invalid username';

function isUnknownPatron(error: HttpErrorResponse): boolean {
  const errors: { col_messageParams?: string[] }[] = error.error?.errors ?? [];

  return error.status === 400 && errors.some(entry => entry.col_messageParams
    ?.some(parameter => parameter.toLowerCase().includes(UNKNOWN_PATRON_MESSAGE)));
}

export interface Invoice {
  invoiceNumber: string;
  invoiceDate: string;
  invoiceAmount: number;
  invoiceState: string;
  documentLink: string;
}

// documentLink comes out of the api response and points at the invoice service on a port
// of its own. The document is fetched through the proxy instead, so that the patron reaches
// it over 443 like the list. The link is checked against the host of the invoice service
// first, so that a manipulated response cannot decide which path is called with the jwt of
// the user. null when it is not one of ours, no request is made then.
const DOCUMENT_HOST = 'bossonline.ch';

function toProxyUrl(link: string): string | null {
  try {
    const url = new URL(link);
    const isTrusted = url.protocol === 'https:'
      && (url.hostname === DOCUMENT_HOST || url.hostname.endsWith(`.${DOCUMENT_HOST}`));
    // the proxy carries the paths of the invoice service unchanged, only the origin differs
    return isTrusted ? new URL(url.pathname, INVOICES_ORIGIN).toString() : null;
  } catch {
    return null;
  }
}

const DOCUMENT_TIMEOUT = 30000;
const DOCUMENT_URL_LIFETIME = 30000;

/**
 * The document tab is a page of its own, so it carries its own texts instead of the
 * labels of the host. They are in english for every language of the interface.
 */
const DOCUMENT_ERRORS = {
  generic: 'The invoice document could not be loaded. Please try again.',
  session: 'Your session has expired. Please log in again and retry.',
  missing: 'This invoice document is no longer available.',
  timeout: 'Loading the invoice document took too long. Please try again.',
  offline: 'The invoice service could not be reached. Please try again later.'
};

const DOCUMENT_ERROR_NOTE = 'You can close this tab.';

const POPUP_BLOCKED_MESSAGE =
  'Your browser blocked the document window. Please allow pop-ups for this site and try again.';

/**
 * The message is for the patron, the detail is for the service desk: it is shown in small
 * print below and repeated in the console. It stays a kind and a status on purpose - the
 * body of the response comes from the invoice service and is not written for our patrons,
 * it can carry internal names or a stack trace, and under responseType blob it is not
 * readable anyway. The full error goes to the console for whoever has it open.
 */
interface DocumentFailure {
  message: string;
  detail: string;
}

function documentFailure(error: unknown): DocumentFailure {
  if (error instanceof TimeoutError) {
    return { message: DOCUMENT_ERRORS.timeout, detail: `TIMEOUT ${DOCUMENT_TIMEOUT / 1000}s` };
  }
  if (!(error instanceof HttpErrorResponse)) {
    return { message: DOCUMENT_ERRORS.generic, detail: 'UNKNOWN' };
  }
  if (error.status === 0) {
    return { message: DOCUMENT_ERRORS.offline, detail: 'NETWORK' };
  }
  if (error.status === 401 || error.status === 403) {
    return { message: DOCUMENT_ERRORS.session, detail: `HTTP ${error.status}` };
  }
  if (error.status === 404) {
    return { message: DOCUMENT_ERRORS.missing, detail: 'HTTP 404' };
  }
  return { message: DOCUMENT_ERRORS.generic, detail: `HTTP ${error.status}` };
}

/** utc to the second, so that it lines up with the log of the invoice service */
function failureReference(detail: string): string {
  return `Error: ${detail} · ${new Date().toISOString().slice(0, 19).replace('T', ' ')} UTC`;
}

// written into the tab as it is, the messages are set through textContent afterwards
const DOCUMENT_TAB_PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Invoice document</title>
<style>
  body {
    margin: 0;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: system-ui, sans-serif;
    background: #fff;
    color: #1c1b1f;
  }
  .slsp-document { max-width: 26rem; padding: 1.5rem; text-align: center; }
  .slsp-spinner {
    width: 2.5rem;
    height: 2.5rem;
    margin: 0 auto 1.25rem;
    border: 3px solid #d0cfd4;
    border-top-color: #1c1b1f;
    border-radius: 50%;
    animation: slsp-spin 1s linear infinite;
  }
  .slsp-note { font-size: .875rem; color: #6b6a70; }
  /* quoted into a support ticket, so it is selectable and set apart from the message */
  .slsp-reference:not(:empty) {
    margin-top: 2rem;
    padding-top: 1rem;
    border-top: 1px solid #d0cfd4;
    font-family: ui-monospace, monospace;
    font-size: .75rem;
    color: #6b6a70;
    user-select: all;
  }
  @keyframes slsp-spin { to { transform: rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) { .slsp-spinner { animation-duration: 2.5s; } }
  @media (prefers-color-scheme: dark) {
    body { background: #1c1b1f; color: #e6e1e5; }
    .slsp-spinner { border-color: #48464c; border-top-color: #e6e1e5; }
    .slsp-note { color: #cac4d0; }
    .slsp-reference:not(:empty) { border-top-color: #48464c; color: #cac4d0; }
  }
</style>
</head>
<body>
<div class="slsp-document" role="status">
  <div class="slsp-spinner" id="slsp-spinner"></div>
  <p id="slsp-message">Loading invoice document&hellip;</p>
  <p class="slsp-note" id="slsp-note"></p>
  <p class="slsp-reference" id="slsp-reference"></p>
</div>
</body>
</html>`;

@Component({
  selector: 'custom-slsp-invoices',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './slsp-invoices.component.html',
  styleUrl: './slsp-invoices.component.scss'
})
export class SlspInvoicesComponent {
  private el = inject(ElementRef<HTMLElement>);
  private router = inject(SHELL_ROUTER);
  private http = inject(HttpClient);
  private translate = inject(TranslateService);
  private store: Store<any> = inject(Store);
  private changeDetector = inject(ChangeDetectorRef);
  private subscriptions = new Subscription();

  labels: Partial<Record<keyof typeof LABELS, string>> = {};
  stateLabels: Record<string, string> = {};
  invoices: Invoice[] = [];
  isLoading = false;
  hasFailed = false;
  // document errors are shown in the tab that was opened, this is only for a blocked popup
  documentError: string | null = null;
  private hasLoaded = false;
  private isViewReady = false;

  /**
   * NDE has no route for the invoices tab, it rides on the overview route as invoices=true.
   * The routed component is not recreated when only the query params change and the shell
   * runs on its own Angular instance, so its navigations do not trigger change detection
   * here - the tab is therefore shown and hidden through the DOM instead of through a
   * template binding, which would need change detection to take effect.
   */
  ngOnInit() {
    this.subscriptions.add(this.router.events.subscribe(() => this.update()));
    this.readLabels();
    this.update();
  }

  ngAfterViewInit() {
    this.isViewReady = true;
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
    document.documentElement.classList.remove(INVOICES_MODE_CLASS);
  }

  /**
   * The translate pipe cannot be used in this template: ngx-translate is shared with the
   * shell, so its inject() looks at the Angular instance of the shell and throws NG0203 as
   * soon as a pipe is created in a later change detection pass of this remote module.
   */
  private readLabels() {
    this.subscriptions.add(this.translate.stream(Object.values(LABELS)).subscribe((translations: Record<string, string>) => {
      this.labels = Object.fromEntries(
        Object.entries(LABELS).map(([name, key]) => [name, translations[key]])
      );
      if (this.isViewReady) {
        this.changeDetector.detectChanges();
      }
    }));
  }

  /** the states are only known once the invoices are there, so their labels are read afterwards */
  private readStateLabels() {
    const states = Array.from(new Set(this.invoices.map(invoice => invoice.invoiceState).filter(Boolean)));
    if (!states.length) {
      return;
    }

    this.subscriptions.add(this.translate.stream(states.map(stateLabelKey))
      .subscribe((translations: Record<string, string>) => {
        this.stateLabels = {};
        for (const state of states) {
          const key = stateLabelKey(state);
          // a missing label comes back as the key itself, then the german state is kept
          this.stateLabels[state] = translations[key] === key ? state : translations[key];
        }
        if (this.isViewReady) {
          this.changeDetector.detectChanges();
        }
      }));
  }

  private update() {
    const showInvoices = new URLSearchParams(window.location.search).get('invoices') === 'true';

    this.el.nativeElement.style.display = showInvoices ? '' : 'none';
    document.documentElement.classList.toggle(INVOICES_MODE_CLASS, showInvoices);

    if (showInvoices) {
      this.loadInvoices();
    }
  }

  private loadInvoices() {
    if (this.isLoading || this.hasLoaded) {
      return;
    }
    this.isLoading = true;

    // On a reload NDE fills the user state in asynchronously, so the request waits for it
    // instead of reading it once. Guests never pass the filter, they also get a JWT.
    this.subscriptions.add(this.store.select('user').pipe(
      filter((user: any) => !!user?.isLoggedIn && !!user?.jwt),
      take(1)
    ).subscribe((user: any) => this.requestInvoices(user.jwt)));
  }

  private requestInvoices(jwt: string) {
    const body = { jsonrpc: '2.0', method: 'getInvoices', params: {}, id: 1 };

    this.subscriptions.add(this.http.post<{ data?: Invoice[] }>(INVOICES_URL, body, { headers: { token: jwt } })
      .subscribe({
        next: response => {
          this.invoices = response?.data ?? [];
          this.readStateLabels();
          this.finishLoading();
        },
        error: (error: HttpErrorResponse) => {
          if (isUnknownPatron(error)) {
            this.finishLoading();
            return;
          }

          console.error('**SLSP** : SlspInvoicesComponent.requestInvoices()');
          console.error(error);
          this.hasFailed = true;
          this.finishLoading();
        }
      }));
  }

  private finishLoading() {
    this.isLoading = false;
    this.hasLoaded = true;
    // change detection is unreliable in this remote module, so the view is refreshed by hand
    this.changeDetector.detectChanges();
  }

  /**
   * The tab is opened before anything else so that it still belongs to the click of the
   * user, a popup blocker refuses it once it is opened from the response of the request.
   * It carries the loading page until the document is there, and the errors afterwards.
   * Every click opens a tab of its own, so its state stays in this call.
   */
  openDocument(invoice: Invoice) {
    const tab = window.open('', '_blank');
    if (tab) {
      tab.document.write(DOCUMENT_TAB_PAGE);
      tab.document.close();
    }
    this.setDocumentError(tab ? null : POPUP_BLOCKED_MESSAGE);

    // the user is read again on every click, so an expired session is caught before the
    // request. Guests are logged out but carry a jwt as well, see loadInvoices().
    this.subscriptions.add(this.store.select('user').pipe(take(1)).subscribe((user: any) => {
      if (!user?.isLoggedIn || !user?.jwt) {
        this.failDocument(tab, { message: DOCUMENT_ERRORS.session, detail: 'NO SESSION' });
        return;
      }

      const documentUrl = toProxyUrl(invoice.documentLink);
      if (!documentUrl) {
        console.error('**SLSP** : SlspInvoicesComponent.openDocument()');
        console.error(`untrusted document link, no request was made: ${invoice.documentLink}`);
        this.failDocument(tab, { message: DOCUMENT_ERRORS.generic, detail: 'LINK' });
        return;
      }

      this.requestDocument(invoice, documentUrl, user.jwt, tab);
    }));
  }

  private requestDocument(invoice: Invoice, documentUrl: string, jwt: string, tab: Window | null) {
    const body = {
      jsonrpc: '2.0',
      method: 'downloadDocument',
      params: { documentId: invoice.documentLink.split('/').pop() },
      id: 1
    };
    const headers = { token: jwt, Accept: 'application/pdf,application/json,application/octet-stream' };

    this.subscriptions.add(this.http.post(documentUrl, body, { headers, responseType: 'blob' })
      .pipe(timeout(DOCUMENT_TIMEOUT))
      .subscribe({
        next: file => this.openFile(file, tab),
        error: (error: unknown) => {
          console.error('**SLSP** : SlspInvoicesComponent.requestDocument()');
          console.error(error);
          this.failDocument(tab, documentFailure(error));
        }
      }));
  }

  private openFile(file: Blob, tab: Window | null) {
    // the endpoint answers with json or html instead of a pdf when the session has expired
    if (!file.type.includes('pdf') && !file.type.includes('octet-stream')) {
      // the type that came back is the clearest signal there is for this one
      this.failDocument(tab, {
        message: DOCUMENT_ERRORS.session,
        detail: `TYPE ${file.type || 'unknown'}`
      });
      return;
    }

    // a blob url is opened in the origin of primo, so the type is pinned to keep an
    // unexpected body from being sniffed and rendered as html next to the session
    const url = URL.createObjectURL(new Blob([file], { type: 'application/pdf' }));

    // the tab was blocked or the user closed it again while the document was loading
    if (!tab || tab.closed) {
      URL.revokeObjectURL(url);
      return;
    }

    tab.opener = null;
    // replaced, so that the back button of the tab does not return to the loading page
    tab.location.replace(url);
    setTimeout(() => URL.revokeObjectURL(url), DOCUMENT_URL_LIFETIME);
  }

  /** the message replaces the spinner in the tab, the invoice list stays as it is */
  private failDocument(tab: Window | null, failure: DocumentFailure) {
    const reference = failureReference(failure.detail);
    // repeated in the console, so it is in the log of whoever has the tools open as well
    console.error(`**SLSP** : invoice document failed - ${reference}`);

    if (!tab || tab.closed) {
      return;
    }

    tab.document.getElementById('slsp-spinner')?.remove();
    const text = tab.document.getElementById('slsp-message');
    if (text) {
      text.textContent = failure.message;
    }
    const note = tab.document.getElementById('slsp-note');
    if (note) {
      note.textContent = DOCUMENT_ERROR_NOTE;
    }
    const details = tab.document.getElementById('slsp-reference');
    if (details) {
      details.textContent = reference;
    }
  }

  private setDocumentError(message: string | null) {
    this.documentError = message;
    this.changeDetector.detectChanges();
  }
}
