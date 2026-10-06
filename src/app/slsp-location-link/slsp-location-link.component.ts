// Various locations or libraries have links to their own CMS pages.
// If there are no corresponding pages in the codetable, 
// the SLSP Registry is used.

import { AfterViewInit, Component, Input, ViewEncapsulation } from '@angular/core';
import { TranslateService, TranslateModule } from '@ngx-translate/core';
import { catchError, defer, filter, map, Observable, of, switchMap } from 'rxjs';
import { SlspUtilsService } from '../services/slsp-utils.service';
import { CommonModule } from '@angular/common';

interface LocationHostComponent {
  location?: {
    libraryCode?: string;
    subLocationCode?: string;
    mainLocation?: string;
  };
  expanded?: boolean;
}

@Component({
  selector: 'custom-slsp-location-link',
  templateUrl: './slsp-location-link.component.html',
  styleUrls: ['./slsp-location-link.component.scss'],
  standalone: true,   
  encapsulation: ViewEncapsulation.None,
  imports: [
    CommonModule,
    TranslateModule
  ]     
})
export class SlspLocationLinkComponent implements AfterViewInit {

  libraryCode = '';
  subLocationCode = '';
  mainLocation = '';
  @Input() hostComponent: LocationHostComponent = {};

  link$: Observable<string | null> = defer(() => {
    if (!this.hostComponent?.location) return of(null);

    this.subLocationCode = this.hostComponent.location.subLocationCode ?? '';
    this.libraryCode = this.hostComponent.location.libraryCode ?? '';
    this.mainLocation = this.hostComponent.location.mainLocation ?? '';

    return this.getLink()
    .pipe(
      map(text => this.slspUtilsService.sanitizeHtml(text)),
      filter((text): text is string => !!text),
      switchMap(text =>
        this.translate.get('nui.aria.newWindow').pipe(
          map(newWindowText => this.addAriaLabel(text, newWindowText))
        )
      )
    )
  });
  
  
  constructor(
    private translate: TranslateService,
    private slspUtilsService: SlspUtilsService
  ){} 


  ngAfterViewInit(): void {
    // Expand location container
    //this.hostComponent.expanded = true;
  }
  
  
  // 991015197419705501
  // 990010808770205503 
  private getLink(): Observable<string | null> {    
    return this.translate.stream(`slsp.locationLink.${this.libraryCode}.${this.subLocationCode}`).pipe(
      switchMap(translation1 => {
        if (translation1 !== `slsp.locationLink.${this.libraryCode}.${this.subLocationCode}`) {
          return of(translation1); 
        }
  
        return this.translate.stream(`slsp.locationLink.${this.libraryCode}`).pipe(
          switchMap(translation2 => {
            if (translation2 !== `slsp.locationLink.${this.libraryCode}`) {
              return of(translation2); 
            }
            return this.translate.stream('slsp.locationLink.default', {
              code: this.libraryCode,
              libraryName: this.mainLocation,
            })
          })
        )
      }),
      catchError((err) => {
        console.error('**SLSP** : SlspLocationLinkComponent.getLink');
        console.error(err);
        return of(null);
      }) 
    )
  }

  // adds aria-label attribute to link from codetable, if it opens in a new window.
  // parts of aria-label are textvalue and "opens in new window" (from translation file)
  private addAriaLabel(text: string, newWindowText: string): string {
    try {
      if (!newWindowText) return text;

      const wrapper = document.createElement('div');
      wrapper.innerHTML = text;

      wrapper.querySelectorAll('a[target="_blank"]').forEach(anchor => {
        const label = (anchor.getAttribute('aria-label') || anchor.textContent)?.trim();
        anchor.setAttribute('aria-label', label ? `${label} ${newWindowText}` : newWindowText);
      });
      
      return wrapper.innerHTML;
    } catch (err) {
      console.error('**SLSP** : SlspLocationLinkComponent.addAriaLabel', err);
      console.error(err);
      return text;
    }
  }

}