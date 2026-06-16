import { Component, Inject, Input, ElementRef, Renderer2 } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Store } from '@ngrx/store';

@Component({
  selector: 'custom-slsp-collapse-related',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './slsp-collapse-related.component.html',
  styleUrl: './slsp-collapse-related.component.scss'
})
export class SlspCollapseRelatedComponent {
  private translationButton: HTMLElement | null = null;
  private translationSvg: SVGElement | null = null;
  private translationLabelSpan: HTMLElement | null = null;
  private langChangeSubscription: any;
  public store = Inject(Store);

  @Input() public hostComponent!: any;

  constructor(
    private el: ElementRef,
    private renderer: Renderer2,
    private translate: TranslateService
  ) { }


  ngOnInit() {
      // Neues Markup: h4 ist jetzt in div.related-titles-list > div > h4.mat-title-medium
      const relatedTitlesList = document.querySelector('div.related-titles-list') as HTMLElement;
      if (!relatedTitlesList) return;

      // Das h4 suchen
      const headerDiv = relatedTitlesList.querySelector('div > h4.mat-title-medium') as HTMLElement;
      // Die eigentliche Liste (flex-column)
      const flexColumnDiv = relatedTitlesList.querySelector('div.flex-column.gap-1') as HTMLElement;

      // Prüfe direkt beim Seitenaufruf, ob eine location kein relatedTitle hat
      const noRelated = this.hasNoRelatedTitles();
      console.log('hasNoRelatedTitles (ngOnInit):', noRelated);

      // Setze die Liste auf collapsed, falls keine relatedTitles
      if (flexColumnDiv && noRelated) {
        flexColumnDiv.style.display = 'none';
      }

      if (headerDiv) {
        // Prüfe, ob bereits ein Button existiert
        const parentDiv = headerDiv.parentElement;
        if (parentDiv && parentDiv.querySelector('button.slsp-related-titles-header')) {
          return;
        }

        this.translate.get('nui.locations.related_locations').subscribe((translated: string) => {
          const button = this.renderer.createElement('button');
          this.renderer.addClass(button, 'slsp-related-titles-header');
          this.renderer.addClass(button, 'mdc-button');
          this.renderer.addClass(button, 'mat-mdc-button');
          this.renderer.addClass(button, 'mat-primary');
          this.renderer.addClass(button, 'mat-mdc-button-base');
          this.renderer.addClass(button, 'ng-star-inserted');
          this.renderer.setStyle(button, 'width', 'fit-content');

          // Ripple span
          const rippleSpan = this.renderer.createElement('span');
          this.renderer.addClass(rippleSpan, 'mat-mdc-button-persistent-ripple');
          this.renderer.addClass(rippleSpan, 'mdc-button__ripple');
          this.renderer.appendChild(button, rippleSpan);

          // Label span
          const labelSpan = this.renderer.createElement('span');
          this.renderer.setProperty(labelSpan, 'innerText', translated);
          this.renderer.appendChild(button, labelSpan);

          // SVG Icon
          const svgNS = 'http://www.w3.org/2000/svg';
          const svg = this.renderer.createElement('svg', svgNS);
          this.renderer.setAttribute(svg, 'width', '24');
          this.renderer.setAttribute(svg, 'height', '24');
          this.renderer.setAttribute(svg, 'viewBox', '0 0 24 24');
          this.renderer.setStyle(svg, 'verticalAlign', 'middle');
          this.renderer.addClass(svg, 'collapse-arrow');

          // mask
          const mask = this.renderer.createElement('mask', svgNS);
          this.renderer.setAttribute(mask, 'id', 'mask0_691_1866');
          this.renderer.setAttribute(mask, 'mask-type', 'alpha');
          this.renderer.setAttribute(mask, 'maskUnits', 'userSpaceOnUse');
          this.renderer.setAttribute(mask, 'x', '0');
          this.renderer.setAttribute(mask, 'y', '0');
          this.renderer.setAttribute(mask, 'width', '24');
          this.renderer.setAttribute(mask, 'height', '24');
          const rect = this.renderer.createElement('rect', svgNS);
          this.renderer.setAttribute(rect, 'width', '24');
          this.renderer.setAttribute(rect, 'height', '24');
          this.renderer.setAttribute(rect, 'fill', '#D9D9D9');
          this.renderer.appendChild(mask, rect);
          this.renderer.appendChild(svg, mask);

          // g and path
          const g = this.renderer.createElement('g', svgNS);
          const path = this.renderer.createElement('path', svgNS);
          this.renderer.setAttribute(path, 'd', 'M12 14.9499C11.8667 14.9499 11.7417 14.9291 11.625 14.8874C11.5084 14.8457 11.4 14.7749 11.3 14.6749L6.70005 10.0749C6.51672 9.89157 6.42505 9.65824 6.42505 9.3749C6.42505 9.09157 6.51672 8.85824 6.70005 8.6749C6.88338 8.49157 7.11672 8.3999 7.40005 8.3999C7.68338 8.3999 7.91672 8.49157 8.10005 8.6749L12 12.5749L15.9 8.6749C16.0834 8.49157 16.3167 8.3999 16.6 8.3999C16.8834 8.3999 17.1167 8.49157 17.3 8.6749C17.4834 8.85824 17.575 9.09157 17.575 9.3749C17.575 9.65824 17.4834 9.89157 17.3 10.0749L12.7 14.6749C12.6 14.7749 12.4917 14.8457 12.375 14.8874C12.2584 14.9291 12.1334 14.9499 12 14.9499Z');
          this.renderer.appendChild(g, path);
          this.renderer.appendChild(svg, g);
          this.renderer.appendChild(button, svg);

          // Button direkt nach dem h4 einfügen
          if (parentDiv) {
            parentDiv.insertBefore(button, headerDiv.nextSibling);
            // h4 entfernen
            parentDiv.removeChild(headerDiv);
          }

          // Click-Handler mit SVG-Rotation und Collapse
          this.renderer.listen(button, 'click', () => {
            if (flexColumnDiv) {
              if (flexColumnDiv.style.display === 'none') {
                flexColumnDiv.style.display = '';
                this.renderer.addClass(svg, 'rotated');
              } else {
                flexColumnDiv.style.display = 'none';
                this.renderer.removeClass(svg, 'rotated');
              }
            }
          });

          // Speichere Referenzen für spätere Updates
          this.translationButton = button;
          this.translationSvg = svg;
          this.translationLabelSpan = labelSpan;
        });

        // Sprache-Wechsel-Listener
        this.langChangeSubscription = this.translate.onLangChange.subscribe(() => {
          if (this.translationLabelSpan) {
            this.translate.get('nui.locations.related_locations').subscribe((translated: string) => {
              this.renderer.setProperty(this.translationLabelSpan, 'innerText', translated);
            });
          }
        });
      }
  }

  hasNoRelatedTitles(): boolean {
    // Prüfe, ob hostComponent.location ein Array ist
    const locations: Array<{ relatedTitle?: any }> = Array.isArray(this.hostComponent.location)
      ? this.hostComponent.location
      : [this.hostComponent.location];
    console.log('locations', locations);
    // Finde, ob einer der locations kein relatedTitle hat
    const hasNoRelated = locations.some((loc: { relatedTitle?: any }) => !loc.relatedTitle || loc.relatedTitle.length === 1);
    if (hasNoRelated) {
      console.log('Mindestens eine location hat kein relatedTitle.');
    }
    return hasNoRelated;
  }

}
