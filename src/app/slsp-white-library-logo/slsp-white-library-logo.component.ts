import { Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';


@Component({
  selector: 'custom-slsp-white-library-logo',
  standalone: true,
  imports: [],
  templateUrl: './slsp-white-library-logo.component.html',
  styleUrl: './slsp-white-library-logo.component.scss'
})

export class SlspWhiteLibraryLogoComponent {
  private store = inject(Store);

  viewVid: string | undefined;
  viewVidDashed: string | undefined;
  language: string | undefined;

  ngOnInit() {
  this.store.subscribe(state => {
    this.viewVid = state.viewConfig.config.vid;  
    this.viewVidDashed = this.viewVid?.replace(/:/g, '-');
    this.language = state.language.lang;
      //console.log('FULL STORE, state:', state);
      //console.log('LANGUAGE:', state.language.lang);
      //console.log('Vid:', state.viewConfig.config.vid); 
    });
  }
}
