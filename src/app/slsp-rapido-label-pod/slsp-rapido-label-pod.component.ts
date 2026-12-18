import { Component, inject, Input, ElementRef, Renderer2 } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Store } from '@ngrx/store';

@Component({
  selector: 'custom-slsp-rapido-label-pod',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './slsp-rapido-label-pod.component.html',
  styleUrl: './slsp-rapido-label-pod.component.scss'
})
export class SlspRapidoLabelPodComponent {
  private store = inject(Store);
  private translate = inject(TranslateService);
  private renderer = inject(Renderer2);
  private el = inject(ElementRef);
  @Input() hostComponent!: any;



  ngOnInit() {
    //console.log('RAPIDO LABEL POD hostComponent:', this.hostComponent);
    this.store.subscribe(state => {
      //console.log('RAPIDO LABEL POD FULL STORE:', state);
      const podId = state["ngrs-general"]?.chosenOfferInformation?.offerInformation?.podId;
      const labelElement = document.querySelector('span[data-qa="rapido.tiles.physicalWithTermsTileLine3"]');
      // console.log('RAPIDO LABEL POD labelElement:', labelElement);
      // console.log('RAPIDO LABEL POD podId:', podId);

      // Liste der relevanten podIds
      const relevantPodIds = [
        '452084165700000041',
        '452167832730000041',
        '452167827350000041',
        '452497325370000041',
        '452497929300000041',
        '529457897220000041'
      ];

      this.translate.get('customized.rapido.readingroom').subscribe((translated: string) => {
        // console.log('RAPIDO LABEL POD translated label:', translated);
        if (labelElement && relevantPodIds.includes(podId)) {
          // Prüfen, ob das Label-Span bereits existiert
          const existing = labelElement.querySelector('span[data-qa="custom-rapido-readingroom-label"]');
          // console.log('RAPIDO LABEL POD existing label:', existing);
          if (!existing) {
            const labelSpan = this.renderer.createElement('span');
            this.renderer.setAttribute(labelSpan, 'data-qa', 'custom-rapido-readingroom-label');
            this.renderer.setAttribute(labelSpan, 'aria-label', translated);
            this.renderer.setProperty(labelSpan, 'innerText', translated);
            this.renderer.appendChild(labelElement, labelSpan);
          }
        }

      });
      const digitalLabelElement = document.querySelector('span[data-qa="rapido.tiles.digitalWithTermsLine4"]');
      const isDigitalTyle = this.hostComponent?.ngrsOfferComponent?.tileType === 'RapidoDigitalTile';
      //console.log('RAPIDO LABEL POD digitalLabelElement:', digitalLabelElement);

      this.translate.get('customized.rapido.digi').subscribe((translated: string) => {
        if (digitalLabelElement && isDigitalTyle) {
          // Prüfen, ob das Label-Span bereits existiert
          const digiExisting = digitalLabelElement.parentElement?.querySelector('span[data-qa="custom-rapido-digital-label"]');
          if (!digiExisting) {
            const digiLabelSpan = this.renderer.createElement('span');
            this.renderer.setAttribute(digiLabelSpan, 'data-qa', 'custom-rapido-digital-label');
            this.renderer.setAttribute(digiLabelSpan, 'aria-label', translated);
            this.renderer.setProperty(digiLabelSpan, 'innerText', translated);
            // Füge das neue Element direkt nach digitalLabelElement ein
            const parent = digitalLabelElement.parentElement;
            if (parent) {
              this.renderer.insertBefore(parent, digiLabelSpan, digitalLabelElement.nextSibling);
            }
          }
        }
      })

    });
  }

}
