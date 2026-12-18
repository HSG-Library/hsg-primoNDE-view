// Displays a translated
// fees link for digitization and ILL requests, not for loan requests
// placing it after the request dialog content.
// formTypes are: 'AlmaDigitization', 'AlmaDigitizationOther', 'AlmaItemDigitization', 'BlankIllRequest'

import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, Input, OnDestroy, Renderer2, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { SafeTranslatePipe } from '../pipes/safe-translate.pipe';

export interface HostComponent {
  formType?: string;
}

@Component({
  selector: 'custom-slsp-fees-link',
  standalone: true,
  imports: [AsyncPipe, SafeTranslatePipe],
  templateUrl: './slsp-fees-link.component.html',
  styleUrl: './slsp-fees-link.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SlspFeesLinkComponent implements AfterViewInit, OnDestroy {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);
  private domObserver?: MutationObserver;
  private viewInitialized = false;

  isRenderFeesLink = false;
  isDigitizationRequest = false;
  isIllRequest = false;

  @Input() 
  set hostComponent(value: HostComponent) {
    
    // digitization form?
    this.isDigitizationRequest = [
      'AlmaDigitization',
      'AlmaDigitizationOther',
      'AlmaItemDigitization'
    ].includes(value?.formType ?? '');
    
    // Ill Request?
    this.isIllRequest = [
      'BlankIllRequest'
    ].includes(value?.formType ?? '');

    // should fees link be rendered
    this.isRenderFeesLink = this.isDigitizationRequest || this.isIllRequest;
    
    // proceed only if fees link should be rendered
    // do not start rendering if view is not yet initialized
    // and maybe nde-base-request-form not yet in DOM
    if (this.isRenderFeesLink && this.viewInitialized) {
      this.renderFeesLink();
    } else if (!this.isRenderFeesLink) {
      this.stopDomObserver();
    }
  }

  ngAfterViewInit(): void {
    this.viewInitialized = true;
    this.renderFeesLink();
  }

  private renderFeesLink(): void {
    if (!this.isRenderFeesLink || this.domObserver) {
      return;
    }

    const requestForm = document.querySelector<HTMLElement>('nde-base-request-form');
    if (!requestForm) {
      return;
    }

    if (this.moveFeesLinkAfterDialogContent(requestForm)) {
      return;
    }

    this.domObserver = new MutationObserver(() => {
      if (this.moveFeesLinkAfterDialogContent(requestForm)) {
        this.stopDomObserver();
      }
    });
    this.domObserver.observe(requestForm, { childList: true, subtree: true });
  }

  ngOnDestroy(): void {
    this.stopDomObserver();
  }

  private stopDomObserver(): void {
    this.domObserver?.disconnect();
    this.domObserver = undefined;
  }

  private moveFeesLinkAfterDialogContent(requestForm: HTMLElement): boolean {
    const dialogContent = requestForm.querySelector<HTMLElement>('form mat-dialog-content');
    const dialogContentParent = dialogContent?.parentElement;
    const feesLink = this.elementRef.nativeElement.querySelector('.slsp-form-fees-link')
      ?? dialogContentParent?.querySelector('.slsp-form-fees-link');

    if (!feesLink || !dialogContent || !dialogContentParent || !requestForm.contains(dialogContent)) {
      return false;
    }

    if (feesLink.parentNode === dialogContentParent && dialogContent.nextSibling === feesLink) {
      return true;
    }

    this.renderer.insertBefore(dialogContentParent, feesLink, dialogContent.nextSibling);
    return true;
  }
}

/*
slsp.fees-link.url
slsp.fees-link.linktext
slsp.fees-link.text
<a href="https://slsp.ch/preisgestaltung-swisscovery/" target="_blank">Informationen zu den Gebühren (Für Details/Ausnahmen kontaktieren Sie bitte Ihre Bibliothek)</a>
<a href="https://slsp.ch/fr/tarification-swisscovery/" target="_blank">d'informations concernant les frais (pour les détails/exceptions veuillez contacter votre bibliothèque)</a>
<a href="https://slsp.ch/it/tariffario-per-swisscovery/" target="_blank">Informazioni sulle tariffe (per maggiori dettagli/eccezioni si prega di contattare la propria biblioteca)</a>
<a href="https://slsp.ch/en/pricing-swisscovery-fees/" target="_blank">Information about the fees (Please check the details/exceptions with your library)</a>
*/