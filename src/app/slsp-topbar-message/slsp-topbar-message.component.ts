/*
A message for the topbar is retrieved from the codetables.
The message is inserted as HTML (link as link, not as HTML code).
Only certain tags/attributes are allowed in the message.
For security reasons, all other elements/attributes are removed.

If the value is NOT_DEFINED: message='' -> !message = falsy
If the code does not exist in the codetables: message = 'slsp.topbarMessage.message'
*/

import { Component, inject, ViewEncapsulation } from '@angular/core';
import { catchError,  combineLatest,  map, Observable, of } from 'rxjs';
import { TranslateService, TranslateModule } from '@ngx-translate/core';
import { AsyncPipe } from '@angular/common';
import { SafeHtml } from '@angular/platform-browser';
import { SlspUtilsService } from '../services/slsp-utils.service';
import { createFeatureSelector, createSelector, Store } from '@ngrx/store';

interface TopbarMessage {
  nzMessage: SafeHtml | null;
  viewMessage: SafeHtml | null;
}  

const selectViewConfigState = createFeatureSelector<any>('viewConfig');
const selectConfig = createSelector(selectViewConfigState,(state) => state.config);

@Component({
  selector: 'custom-slsp-topbar-message',
  standalone: true,
  encapsulation: ViewEncapsulation.None,  
  imports: [
    AsyncPipe,
    TranslateModule
  ],   
  templateUrl: './slsp-topbar-message.component.html',
  styleUrls: ['./slsp-topbar-message.component.scss']
})

export class SlspTopbarMessageComponent {
  private translate = inject(TranslateService);
  private slspUtilsService = inject(SlspUtilsService);
  private store = inject(Store);

  vid = this.store.selectSignal(selectConfig)()?.vid ?? '';

  message$: Observable<TopbarMessage | null> = combineLatest([
      this.translate.stream('slsp.topbarMessage.message'),
      this.translate.stream('slsp.topbarMessage.message.' + this.vid),
    ]).pipe(
      map(([nzMessage, viewMessage]) => {
          
          // if NOT_DEFINED: message='' -> !message = falsy
          // if code does not exist: message = 'slsp.topbarMessage.message'
          
          if(!nzMessage || nzMessage === 'slsp.topbarMessage.message'){
            nzMessage = null;
          }
          nzMessage = nzMessage ? this.slspUtilsService.sanitizeHtml(nzMessage) : null;
          // example: slsp.topbarMessage.message.41SLSP_HPH:Test_NDE
          if(!viewMessage || viewMessage === 'slsp.topbarMessage.message.' + this.vid){
            viewMessage = null;
          }
          viewMessage = viewMessage ? this.slspUtilsService.sanitizeHtml(viewMessage) : null;

          return nzMessage === null && viewMessage === null
            ? null
            : { nzMessage, viewMessage };
        }),
      catchError(err => {
        console.error('**SLSP** : SlspTopbarMessageComponent');
        console.error(err);
        return of(null);
      })
    )

}
