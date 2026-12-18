import { Component, Input } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'custom-slsp-hide-remaining-balance',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './slsp-hide-remaining-balance.component.html',
  styleUrl: './slsp-hide-remaining-balance.component.scss'
})
export class SlspHideRemainingBalanceComponent {


  constructor(private translate: TranslateService) {}

  @Input() hostComponent!: { result: { fineType: string; thirdLineLabel: string } };
  
  ngOnInit() {
    //console.log('HOST COMPONENT:', this.hostComponent);
    const result = this.hostComponent.result;

    if (result.fineType === 'CLOSED') {
      this.translate.get('nui.additionalCodes.HFrUserFinesFees.fineFeeStatus.CLOSED')
        .subscribe((closedTranslation: string) => {
          result.thirdLineLabel = closedTranslation;
        });
    }
  }
}
