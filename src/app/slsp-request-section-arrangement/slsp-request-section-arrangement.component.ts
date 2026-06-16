import { Component, inject, ElementRef, Renderer2 } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Store } from '@ngrx/store';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'custom-slsp-request-section-arrangement',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './slsp-request-section-arrangement.component.html',
  styleUrl: './slsp-request-section-arrangement.component.scss'
})
export class SlspRequestSectionArrangementComponent {
  private store = inject(Store);
  private translate = inject(TranslateService);

  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) { }
  ngOnInit() {
    this.store.subscribe(state => {
      // console.log('FULL STORE, state:', state);
      //console.log('FULL STORE user.isLoggedIn:', state.user.isLoggedIn);

      ///////////////////////////////////////////////
      //hide request section if user is not logged in
      const userIsLoggedIn = state.user.isLoggedIn;
      const requestContainers = document.querySelectorAll('.item-level-request-msg-container');
      const rapidoContainer = document.querySelector('nde-ngrs-get-it-other-location');

      if (!userIsLoggedIn) {
        requestContainers.forEach(container => {
          (container as HTMLElement).style.display = 'none';
        });
        if (rapidoContainer) {
          (rapidoContainer as HTMLElement).style.display = 'none';
        }
      } else {
        requestContainers.forEach(container => {
          (container as HTMLElement).style.display = '';
        });
        if (rapidoContainer) {
          (rapidoContainer as HTMLElement).style.display = '';
        }
      }
    });


    /////////////////////////////////////////////////////////
    //Rapido fees link 
    const requestTitleElement = document.querySelector('mat-panel-title.mat-expansion-panel-header-title.nde-ngrs-get-it-other-location-mat-title-request.ng-star-inserted');

    forkJoin({
      text: this.translate.get('customized.rapido.fees'),
      url: this.translate.get('customize.fullview.feesUrl')
    }).subscribe(({ text, url }) => {
      if (requestTitleElement) {
        // <a> Element erzeugen
        const link = this.renderer.createElement('a');
        this.renderer.setAttribute(link, 'href', url);
        this.renderer.setAttribute(link, 'target', '_blank');
        this.renderer.addClass(link, 'slsp-fees-link');
        this.renderer.appendChild(link, this.renderer.createText(text));

        // mat-icon Element erzeugen
        const matIcon = this.renderer.createElement('mat-icon');
        this.renderer.addClass(matIcon, 'mat-icon');
        this.renderer.addClass(matIcon, 'notranslate');
        this.renderer.addClass(matIcon, 'nde-mat-icon-size');
        this.renderer.addClass(matIcon, 'mat-icon-no-color');
        this.renderer.addClass(matIcon, 'ng-star-inserted');
        this.renderer.setAttribute(matIcon, 'role', 'img');
        this.renderer.setAttribute(matIcon, 'aria-hidden', 'true');
        this.renderer.setAttribute(matIcon, 'data-mat-icon-type', 'svg');
        this.renderer.setAttribute(matIcon, 'data-mat-icon-name', 'Open-in-a-new-window');

        // SVG erzeugen
        const svgNS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('height', '100%');
        svg.setAttribute('viewBox', '0 -960 960 960');
        svg.setAttribute('width', '100%');
        svg.setAttribute('fit', '');
        svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
        svg.setAttribute('focusable', 'false');
        svg.innerHTML = '<path d="m256-240-56-56 384-384H240v-80h480v480h-80v-344L256-240Z"></path>';

        // SVG in mat-icon einfügen
        matIcon.appendChild(svg);

        // mat-icon an das Ende des Links anhängen
        this.renderer.appendChild(link, matIcon);

        // Link in das Ziel-Element einfügen
        this.renderer.appendChild(requestTitleElement, link);
      }
    });
  }



  ngDoCheck() {
    const itemLevelButtons = document.querySelectorAll('nde-requests .item-level-request-msg-container button.mat-mdc-button') as NodeListOf<HTMLElement>;
    itemLevelButtons.forEach(btn => {
      if (!btn.classList.contains('nde-ngrs-offer-drawer-button')) {
        btn.classList.add('nde-ngrs-offer-drawer-button');
      }
      if (!btn.classList.contains('mat-mdc-unelevated-button')) {
        btn.classList.add('mat-mdc-unelevated-button');
      }
      if (btn.classList.contains('link-button')) {
        btn.classList.remove('link-button');
      }
    });

    const removeElements = document.querySelector('.nde-ngrs-get-it-other-location-vertical-line-container.ng-star-inserted, .nde-ngrs-get-it-other-location-separator.ng-star-inserted, mat-panel-title.mat-expansion-panel-header-title.mat-title-request.ng-star-inserted') as HTMLElement;
    if (removeElements && removeElements.parentNode) {
      removeElements.parentNode.removeChild(removeElements);
    }
    // Replace SVG for mat-icon[data-mat-icon-name="Mail"]
    const mailIcon = document.querySelector('mat-icon[data-mat-icon-name="Mail"] svg');
    if (mailIcon && mailIcon.parentNode) {
      mailIcon.parentNode.removeChild(mailIcon);
      const newMailSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      newMailSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      newMailSvg.setAttribute('id', 'Ebene_2');
      newMailSvg.setAttribute('width', '100%');
      newMailSvg.setAttribute('height', '100%');
      newMailSvg.setAttribute('viewBox', '0 0 185 185');
      newMailSvg.innerHTML = `<g id="System_icons"><g><rect width="185" height="185" fill="none" opacity=".2"></rect><g><g><circle cx="130" cy="130" r="10.57" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="6"></circle><path d="M145.26,152.31c-4.34,2.98-9.6,4.69-15.26,4.69-14.91,0-27-12.09-27-27s12.09-27,27-27,27,12.09,27,27v2.35c0,4.54-3.68,8.21-8.21,8.21s-8.22-3.68-8.22-8.21v-2.35" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="6"></path></g><g><path d="M88.91,130H37c-4.97,0-9-4.03-9-9V55c0-4.96,4.03-9,9-9h108c4.97,0,9,4.04,9,9v42.32" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="6"></path><polyline points="151 49 91 97 31 49" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="6"></polyline></g></g></g></g>`;
      const matMailIcon = document.querySelector('mat-icon[data-mat-icon-name="Mail"]');
      if (matMailIcon) {
        matMailIcon.appendChild(newMailSvg);
        matMailIcon.classList.remove('mat-icon');
      }
    }

    const courierIcon = document.querySelector('mat-icon[data-mat-icon-name="Physical_Copy"] svg');
    if (courierIcon && courierIcon.parentNode) {
      // Remove the old SVG
      courierIcon.parentNode.removeChild(courierIcon);
      // Create the new SVG element
      const newSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      newSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      newSvg.setAttribute('id', 'Ebene_2');
      newSvg.setAttribute('width', '100%');
      newSvg.setAttribute('height', '100%');
      newSvg.setAttribute('viewBox', '0 0 185 185');
      newSvg.innerHTML = `<g id="System_icons"><g><rect width="185" height="185" fill="none" opacity=".2"></rect><g><line x1="6.16" y1="82.58" x2="29.16" y2="82.62" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="6"></line><line x1="17.66" y1="97.91" x2="29.16" y2="97.95" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="6"></line><line x1="25.33" y1="113.24" x2="29.16" y2="113.28" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="6"></line><g><circle cx="151.84" cy="125.5" r="12" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="6"></circle><circle cx="67.84" cy="125.5" r="12" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="6"></circle><polyline points="163.84 125.5 178.84 125.5 178.84 98.5 160.47 65.84 124.84 65.84 124.84 47.5 40.84 47.5 40.84 125.5 55.84 125.5" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="6"></polyline><line x1="139.84" y1="125.5" x2="79.84" y2="125.5" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="6"></line><line x1="124.84" y1="53.5" x2="124.84" y2="125.5" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="6"></line><line x1="178.84" y1="98.5" x2="124.84" y2="98.5" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="6"></line></g></g></g></g>`;
      // Insert the new SVG in place of the old one
      const matIcon = document.querySelector('mat-icon[data-mat-icon-name="Physical_Copy"]');
      if (matIcon) {
        matIcon.appendChild(newSvg);
      }
    }

    // Umstrukturierung für alle Container
    const containers = document.querySelectorAll('.item-level-request-msg-container');
    containers.forEach(container => {
      const span = container.querySelector('.inline-text');
      const infoIcon = container.querySelector('mat-icon[data-mat-icon-name="info"]');
      const button = container.querySelector('button.mat-mdc-button');

      if (span && infoIcon && button) {
        // Icon als erstes Kind ins <span> verschieben
        if (infoIcon.parentNode !== span) {
          span.insertBefore(infoIcon, span.firstChild);
        }
        // <span> und Button in die richtige Reihenfolge bringen
        if (container.firstChild !== span) {
          container.insertBefore(span, container.firstChild);
        }
        if (span.nextSibling !== button) {
          container.insertBefore(button, span.nextSibling);
        }
      }
    });



  }
}
