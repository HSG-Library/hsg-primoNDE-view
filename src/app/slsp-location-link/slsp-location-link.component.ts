// Various locations or libraries have links to their own CMS pages.
// If there are no corresponding pages in the codetable, the SLSP Registry is used.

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
    this.hostComponent.expanded = true;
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
      return text;
    }
  }

}

/*
slsp.locationLink.default
<a href="https://registration.slsp.ch/libraries?search={{code}}" target="_blank">{{libraryName}}</a>

slsp.locationLink.E01
<a href="https://library.ethz.ch/standorte-und-medien/standorte-und-oeffnungszeiten/lesesaal.html" target="_blank" >ETH-Bibliothek<a>

slsp.locationLink.E03
<a href="https://library.ethz.ch/standorte-und-medien/standorte-und-oeffnungszeiten/baubibliothek.html" target="_blank" >Baubibliothek<a>

slsp.locationLink.E06.E06LI
<a href="https://lit.ethz.ch/die-gruppe/wie-sie-uns-finden.html" target="_blank">Professur für Literatur- und Kulturwissenschaft</a>

slsp.locationLink.E06.E06EQ
<a href="https://ethz.ch/staffnet/de/anstellung-und-arbeit/arbeitsumfeld/diversity.html" target="_blank">ETH Diversity</a>

slsp.locationLink.E33
<a href="https://infozentrum.ethz.ch/" target="_blank" >ETH Infozentrum Chemie Biologie Pharmazie<a>
<a href="https://infozentrum.ethz.ch/en/" target="_blank" >ETH Infozentrum Chemie Biologie Pharmazie<a>

slsp.locationLink.AETH
<a href="https://library.ethz.ch/archivieren-und-digitalisieren/archivieren/hochschularchiv-der-eth-zuerich.html" target="_blank" >Hochschularchiv der ETH Zürich<a>
<a href="https://library.ethz.ch/en/archiving-and-digitising/archiving/eth-zurich-university-archives.html" target="_blank" >ETH Zurich University Archives<a>


slsp.locationLink.E73.E73MF
<a href="https://library.ethz.ch/standorte-und-medien/standorte-und-oeffnungszeiten/max-frisch-archiv.html" target="_blank" >ETH Max Frisch-Archiv<a>
<a href="https://library.ethz.ch/en/standorte-und-medien/standorte-und-oeffnungszeiten/max-frisch-archiv.html" target="_blank" >ETH Max Frisch-Archiv<a>

slsp.locationLink.E73.E73BI
<a href="https://library.ethz.ch/standorte-und-medien/standorte-und-oeffnungszeiten/thomas-mann-archiv.html" target="_blank" >ETH Thomas-Mann-Archiv<a>
<a href="https://library.ethz.ch/en/standorte-und-medien/standorte-und-oeffnungszeiten/thomas-mann-archiv.html" target="_blank" >ETH Thomas-Mann-Archiv<a>


*/