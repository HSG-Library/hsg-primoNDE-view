import { Component, Inject, Input, ElementRef, Renderer2 } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Store } from '@ngrx/store';

@Component({
  selector: 'custom-slsp-collapse-electronic-related',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './slsp-collapse-electronic-related.component.html',
  styleUrl: './slsp-collapse-electronic-related.component.scss'
})
export class SlspCollapseElectronicRelatedComponent {
  public store = Inject(Store);
  public serviceName!: any;
  public serviceHeader!: any;
  public publNote!: any;

  @Input() hostComponent!: any;

  constructor(
    private el: ElementRef,
    private renderer: Renderer2,
    private translate: TranslateService // <-- Use TranslateService here
  ) { }

  ngOnInit() {
    this.serviceName = this.hostComponent.service.name;

    if (this.serviceName === 'RELATED') {

      const grandParent = this.el.nativeElement.parentElement?.parentElement;
      if (grandParent) {
        this.renderer.addClass(grandParent, 'collapsed');

        // Button erstellen
          this.translate.get('c.uresolver.ServicesForRelatedTitles').subscribe((translated: string) => {
            const button = this.renderer.createElement('button');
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
              //this.renderer.setAttribute(svg, 'fill', 'none');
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

              // Click-Handler mit SVG-Rotation
              this.renderer.listen(button, 'click', () => {
                if (grandParent.classList.contains('collapsed')) {
                  this.renderer.removeClass(grandParent, 'collapsed');
                  this.renderer.addClass(svg, 'rotated');
                } else {
                  this.renderer.addClass(grandParent, 'collapsed');
                  this.renderer.removeClass(svg, 'rotated');
                }
              });

            // Button vor dem Großeltern-Element einfügen
            grandParent.parentElement.insertBefore(button, grandParent);
            this.hostComponent.service.header = "";
            this.hostComponent.electronicServices[0].publicNote = "";

          });
      }
    }

    //console.log('host component', this.hostComponent);
    //console.log('service name', this.serviceName);
  }
}
