// There could be special hints for libraries or locations.
// We retrieve these from the code tables (the library code is part of the code table code).

import { Component, Input, Renderer2, ViewChild, ElementRef, AfterViewInit, ViewEncapsulation, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { catchError, defer, filter, map, Observable, of, switchMap, take, tap } from 'rxjs';
import { SlspUtilsService } from '../services/slsp-utils.service';

interface LocationHostComponent {
  location?: {
    libraryCode?: string;
    subLocationCode?: string;
    ilsApiId?: string;
  };
}


@Component({
  selector: 'custom-slsp-location-hint',
  templateUrl: './slsp-location-hint.component.html',
  styleUrls: ['./slsp-location-hint.component.scss'],
  standalone: true,   
  encapsulation: ViewEncapsulation.None,
  imports: [
    AsyncPipe,
  ]     
})
export class SlspLocationHintComponent implements AfterViewInit {

  @Input() hostComponent: LocationHostComponent = {};
  
  @ViewChild('locationHint', { static: false })
  set locationHint(value: ElementRef<HTMLDivElement> | undefined) {
    this.locationHintRef = value;
    this.moveHintIfReady();
  }

  private translate = inject(TranslateService);
  private slspUtilsService = inject(SlspUtilsService);
  private renderer = inject(Renderer2);

  libraryCode = '';
  subLocationCode = '';
  id = '';
  private locationHintRef?: ElementRef<HTMLDivElement>;
  private shouldMoveHint = false;
  hint$!: Observable<string | null>;

  // 991015197419705501
  ngAfterViewInit(): void {

    // do it inside ngAfterViewInit because we need to make sure that the view is initialized and the hint element is available for moving.
    // If we do it only inside the hint$ observable (outside of afterViewInit), there is a chance that the hint is emitted before the view is initialized,
    // which would cause the moveHintIfReady function to not find the hint element and thus not move it.
    this.hint$ = defer(() => {
      if (!this.hostComponent?.location) return of(null);

      this.libraryCode = this.hostComponent.location.libraryCode || '';
      this.subLocationCode = this.hostComponent.location.subLocationCode || '';
      this.id = this.hostComponent.location.ilsApiId || '';

      return this.getLocationHint().pipe(
        map(hint => this.slspUtilsService.sanitizeHtml(hint)),
        filter((hint): hint is string => !!hint),
        take(1),
        tap(() => {
          this.shouldMoveHint = true;
          this.moveHintIfReady();
        }),
        catchError(err => {
          console.error('**SLSP** : SlspLocationHintComponent.hint$');
          console.error(err);
          return of(null);
        })
      );
    });

  }  

  private getLocationHint(): Observable<string | null> {
    return this.translate.stream('slsp.locationHint.' + this.libraryCode + '.' + this.subLocationCode, {id: this.id}).pipe( 
      switchMap(translation1 => {
        if (translation1 !== 'slsp.locationHint.' + this.libraryCode + '.' + this.subLocationCode) {
          return of(translation1); 
        }
        return this.translate.stream('slsp.locationHint.' + this.libraryCode, {id: this.id}).pipe(
          switchMap(translation2 => {
            if (translation2 !== 'slsp.locationHint.' + this.libraryCode) {
              return of(translation2);
            }
            return of(null);
          })
        )
      }),
      catchError(err => {
        console.error('**SLSP** : SlspLocationHintComponent.getLocationHint()');
        console.error(err);
        return of(null);
      })      
    )
  }

  private moveHintIfReady(): void {
    if (!this.shouldMoveHint) return;

    const hintElement = this.locationHintRef?.nativeElement;
    if (!hintElement) {
      return;
    }

    const location = hintElement.closest('nde-location') as HTMLElement | null;
    const newParentElement = location?.querySelector('.getit-holding-info');

    if (newParentElement && newParentElement !== hintElement.parentElement) {
      this.renderer.appendChild(newParentElement, hintElement);
    }

    this.shouldMoveHint = false;
  }
}


/*
slsp.locationHint.E06.E06LI      
Die Bibliothek Professur für Literatur- und Kulturwissenschaft befindet sich <strong>nicht</strong> in der GESS-Bibliothek.<br> <strong>Benutzung nur vor Ort</strong> nach bestätigter Voranmeldung bei <a href="mailto:sekretariat@lit.gess.ethz.ch?subject=Voranmeldung für Benutzung vor Ort von MMS ID {{id}}">sekretariat@lit.gess.ethz.ch</a> möglich.
The library Chair for Literature and Cultural Studies is <strong>not</strong> located at GESS Library.<br><strong>On-site use</strong> only after confirmed appointment with <a href="mailto:sekretariat@lit.gess.ethz.ch?subject=Appointment for on-site use of MMS ID {{id}}">sekretariat@lit.gess.ethz.ch</a> possible.
                    

slsp.locationHint.E06.E06EQ      
The library of ETH Diversity is <strong>not</strong> located at GESS Library.<br><strong>On-site use</strong> only after confirmed appointment with <a href="mailto:diversity@ethz.ch?subject=Appointment for on-site use of MMS ID {{id}}">diversity@ethz.ch</a> possible.
The library of ETH Diversity is <strong>not</strong> located at GESS Library.<br><strong>On-site use</strong> only after confirmed appointment with <a href="mailto:diversity@ethz.ch?subject=Appointment for on-site use of MMS ID {{id}}">diversity@ethz.ch</a> possible.

slsp.locationHint.E33
Möchten Sie einen Scan eines Artikels oder Kapitels aus diesem Dokument bestellen? <a href="mailto:infodesk@chem.ethz.ch?subject=Scan request: MMS ID {{id}}">Schreiben Sie uns!</a>
Would you like to order a scan of an article or a chapter from this document? <a href="mailto:infodesk@chem.ethz.ch?subject=Scan-Anfrage: MMS ID {{id}}">Write to us!</a>


slsp.locationHint.E01.AETH
<strong>Benutzung nur vor Ort</strong> nach Voranmeldung bei <a href="mailto:archiv@library.ethz.ch?subject=Voranmeldung für Benutzung vor Ort von MMS ID {{id}}">archiv@library.ethz.ch</a>
<strong>On-site use</strong> only after appointment with <a href="mailto:archiv@library.ethz.ch?subject=Appointment for on-site use of MMS ID {{id}}">archiv@library.ethz.ch</a>


slsp.locationHint.E73.E73BI
Benutzung nur vor Ort. Auskunft erhalten Sie per E-Mail an: <a href="mailto:tma@library.ethz.ch?subject=Voranmeldung für Benutzung vor Ort von MMS ID {{id}}">tma@library.ethz.ch</a> 
Use only on site. Information can be obtained by e-mail to:  <a href="mailto:tma@library.ethz.ch?subject=Appointment for on-site use of MMS ID {{id}}">tma@library.ethz.ch</a> 


slsp.locationHint.E76
Benutzung vor Ort nur nach bestätigter Voranmeldung bei <a href="mailto:bibliothek@gs.ethz.ch?subject=Voranmeldung für Benutzung vor Ort von MMS ID {{id}}">bibliothek@gs.ethz.ch</a> 
On-site use only after confirmed appointment with <a href="mailto:bibliothek@gs.ethz.ch?subject=Appointment for on-site use von MMS ID {{id}}">bibliothek@gs.ethz.ch</a> 
*/
