import { Component, Input, ElementRef, AfterViewInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

const CLONE_CLASS = 'slsp-login-box-links-clone';

// Module-level state: the observer must outlive the component instance and stop only when the login dialog closes.
let loginFormObserver: MutationObserver | null = null;
let linksSource: HTMLElement | null = null;
let loginFormSeen = false;

function stopObserving() {
  loginFormObserver?.disconnect();
  loginFormObserver = null;
  linksSource = null;
  loginFormSeen = false;
}

function observeOverlay() {
  const root = document.querySelector('.cdk-overlay-container') ?? document.body;
  loginFormObserver?.observe(root, { childList: true, subtree: true });
}

// Inserts a static clone of the rendered links; moving the host custom element would re-run its lifecycle and fail with NG0203.
function ensureLinksInserted() {
  try {
    if (!linksSource) return;
    if (document.querySelector('.login-form')) {
      loginFormSeen = true;
    } else if (loginFormSeen) {
      stopObserving();
      return;
    }
    const actions = document.querySelector('.login-form .authentication-method-wrapper');
    const content = linksSource.querySelector('.slsp-login-box-links');
    if (!actions || !content || actions.querySelector(`:scope > .${CLONE_CLASS}`)) return;

    const clone = content.cloneNode(true) as HTMLElement;
    clone.classList.add(CLONE_CLASS);
    loginFormObserver?.disconnect();
    actions.appendChild(clone);
    observeOverlay();
  } catch (err) {
    console.error('**SLSP** : SlspLoginBoxLinksComponent.ensureLinksInserted');
    console.error(err);
    // Stop observing so a persistent failure is not logged on every mutation
    stopObserving();
  }
}

@Component({
  selector: 'custom-slsp-login-box-links',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './slsp-login-box-links.component.html',
  styleUrl: './slsp-login-box-links.component.scss'
})

export class SlspLoginBoxLinksComponent implements AfterViewInit {
  
  @Input() private hostComponent!: any;
  public lang!: string;

  private el = inject(ElementRef);

  ngAfterViewInit() {
    try {
      this.lang = this.hostComponent.translate.store.currentLang;
      stopObserving();
      linksSource = this.el.nativeElement;
      // The clone is shown instead; hide the original to avoid duplicate links
      this.el.nativeElement.style.display = 'none';
      ensureLinksInserted();
      loginFormObserver = new MutationObserver(ensureLinksInserted);
      observeOverlay();
    } catch (err) {
      console.error('**SLSP** : SlspLoginBoxLinksComponent.ngAfterViewInit');
      console.error(err);
    }
  }
}