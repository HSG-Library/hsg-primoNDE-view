import { Component, inject, Input, ElementRef, Renderer2, AfterViewInit, DoCheck } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Store } from '@ngrx/store';

@Component({
  selector: 'custom-slsp-rapido-label-pickup-location',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './slsp-rapido-label-pickup-location.component.html',
  styleUrl: './slsp-rapido-label-pickup-location.component.scss'
})
export class SlspRapidoLabelPickupLocationComponent implements AfterViewInit, DoCheck {
  private store = inject(Store);
  @Input() hostComponent!: any;

  public institutionName: string | null = null;
  public libraryName: string | null = null;
  public requestFormType: boolean = false;
  public chosenRadioButton: string | null = null;
  public podId: string | null = null;

  public relevantPodIds: string[] = [
    '452084165700000041',
    '452167832730000041',
    '452167827350000041',
    '452497325370000041',
    '452497929300000041',
    '529457897220000041'
  ];

  private pickupMoved = false;

  constructor(private el: ElementRef, private renderer: Renderer2) { }

  ngOnInit() {
     //console.log('HOST COMPONENT:', this.hostComponent);
     //console.log('HOST COMPONENT formType:', this.hostComponent?.formType);
   
    this.requestFormType = this.hostComponent?.formType === 'RapidoPhysicalRequest';

    this.store.subscribe(state => {
      const ngrsGeneral = state?.["ngrs-general"];
      const chosenPickupInfo = ngrsGeneral?.chosenPickupInformation;
      const pickupInfo = chosenPickupInfo?.pickupInformation;
      const offerInfo = ngrsGeneral?.chosenOfferInformation?.offerInformation;

      this.chosenRadioButton = chosenPickupInfo?.chosenPlaceRadio ?? null;
      this.institutionName = pickupInfo?.institutionName ?? null;
      this.libraryName = pickupInfo?.libraryName ?? null;
      this.podId = offerInfo?.podId ?? null;

       //console.log('FULL STORE, state:', state);


      // exchange supply time value 24 to a visual separator
      if (offerInfo?.supplyTime === '24') {
        offerInfo.supplyTime = '|';
      }
    });
  }

  ngAfterViewInit() {
    // Optional: initialer Versuch, falls das h2 schon da ist
    this.tryMovePickupDivs();
  }

  ngDoCheck() {
    if (!this.pickupMoved) {
      this.tryMovePickupDivs();
    }
  }

  private tryMovePickupDivs() {
    const h2 = document.querySelector('.rapido-request-description');
    const pickupDivs = this.el.nativeElement.querySelectorAll('.slsp-pickup');
    if (h2 && pickupDivs.length) {
      pickupDivs.forEach((div: HTMLElement) => {
        h2.parentNode?.insertBefore(div, h2.nextSibling);
      });
      this.pickupMoved = true; // Nur einmal verschieben!
    }
  }
}
