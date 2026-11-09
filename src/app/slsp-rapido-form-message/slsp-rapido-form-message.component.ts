import { Component, Input, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { SafeTranslatePipe } from '../pipes/safe-translate.pipe';
import { Store } from '@ngrx/store';

@Component({
  selector: 'custom-slsp-rapido-form-message',
  standalone: true,
  imports: [CommonModule, TranslateModule, SafeTranslatePipe, AsyncPipe],
  templateUrl: './slsp-rapido-form-message.component.html',
  styleUrl: './slsp-rapido-form-message.component.scss'
})
export class SlspRapidoFormMessageComponent {
  private store = inject(Store);
  public isPhysicalJournalTile: boolean = false;
  @Input() hostComponent!: any;

  ngOnInit() {
    //console.log('HOST COMPONENT:', this.hostComponent);
    //console.log('REQUEST TYPE:', this.hostComponent.props.requestType);

    this.store.subscribe(state => {
      //console.log('FULL STORE, state:', state);
      //console.log('FULL STORE, tileType:', state?.["ngrs-general"]?.chosenOfferInformation?.tileType);

      this.isPhysicalJournalTile = state?.["ngrs-general"]?.chosenOfferInformation?.tileType === 'physicalJournal';
    });
  }
}
