import { Component, ElementRef, Input, OnInit } from '@angular/core';


@Component({
  selector: 'custom-slsp-renew-item-text',
  standalone: true,
  imports: [],
  templateUrl: './slsp-renew-item-text.component.html',
  styleUrl: './slsp-renew-item-text.component.scss'
})
export class SlspRenewItemTextComponent implements OnInit {

  @Input() hostComponent!: any;

  constructor(private readonly elementRef: ElementRef<HTMLElement>) {}
  

  ngOnInit(): void {
    const renewText = this.hostComponent.result.renewstatuses.renewstatus[0];
    const hookWrapper = this.elementRef.nativeElement.closest('ng-component');
    const loanItemElement = hookWrapper?.previousElementSibling;
    if (!(loanItemElement instanceof HTMLElement) || !loanItemElement.matches('nde-loan-item')) {
      return;
    }

    const notRenewableElement = loanItemElement?.querySelector<HTMLElement>(
      'div[data-qa="loans-item-not-renewable"]'
    );
    if (!notRenewableElement || notRenewableElement.nextElementSibling?.classList.contains('slsp-renew-text')) {
      return;
    }

    const renewTextElement = document.createElement('span');
    renewTextElement.className = 'slsp-renew-text';
    renewTextElement.textContent = renewText;
    notRenewableElement.insertAdjacentElement('afterend', renewTextElement);
  }
}
