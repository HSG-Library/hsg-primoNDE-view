import { Component, inject, Input, ElementRef, Renderer2, RendererStyleFlags2, AfterViewInit, DoCheck } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { AsyncPipe } from '@angular/common';
import { SafeTranslatePipe } from '../pipes/safe-translate.pipe';
import { Store } from '@ngrx/store';

@Component({
  selector: 'custom-slsp-rapido-label-pickup-location',
  standalone: true,
  imports: [CommonModule, TranslateModule, SafeTranslatePipe, AsyncPipe],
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
  public tileType: string | null = null;
  public addressName: string | null = null;
  public addressStreet: string | null = null;
  public addressCountry: string | null = null;
  public addressZip: string | null = null;
  public addressCity: string | null = null;
  

  public relevantPodIds: string[] = [
    '452084165700000041',
    '452167832730000041',
    '452167827350000041',
    '452497325370000041',
    '452497929300000041',
    '529457897220000041'
  ];

  private pickupMoved = false;
  private appliedFormTypeClass: string | null = null;
  private appliedTileTypeClass: string | null = null;

  public get normalizedFormType(): string {
    const formType = this.hostComponent?.formType;
    return typeof formType === 'string' ? formType.trim() : '';
  }

  public get normalizedTileType(): string {
    return typeof this.tileType === 'string' ? this.tileType.trim() : '';
  }

  constructor(private el: ElementRef, private renderer: Renderer2) { }

  ngOnInit() {
    console.log('HOST COMPONENT:', this.hostComponent);
    //console.log('HOST COMPONENT formType:', this.hostComponent?.formType);

    this.requestFormType = this.hostComponent?.formType === 'RapidoPhysicalRequest';
    console.log('REQUEST FORM TYPE:', this.requestFormType);

    this.store.subscribe(state => {
      const ngrsGeneral = state?.["ngrs-general"];
      const chosenPickupInfo = ngrsGeneral?.chosenPickupInformation;
      const pickupInfo = chosenPickupInfo?.pickupInformation;
      const offerInfo = ngrsGeneral?.chosenOfferInformation?.offerInformation;
      const tileType = ngrsGeneral?.chosenOfferInformation?.tileType;
      const addressName = state?.user.decodedJwt.displayName;
      const addressStreet = state?.account?.personalDetails?.address1?.value;
      const addressCountry = state?.account?.personalDetails?.country?.value;
      const addressZip = state?.account?.personalDetails?.zip?.value;
      const addressCity = state?.account?.personalDetails?.city?.value;

      this.chosenRadioButton = chosenPickupInfo?.chosenPlaceRadio ?? null;
      this.institutionName = pickupInfo?.institutionName ?? null;
      this.libraryName = pickupInfo?.libraryName ?? null;
      this.podId = offerInfo?.podId ?? null;
      this.tileType = tileType ?? null;
      this.addressName = addressName ?? null;
      this.addressStreet = addressStreet ?? null;
      this.addressCountry = addressCountry ?? null;
      this.addressZip = addressZip ?? null;
      this.addressCity = addressCity ?? null;
      
       console.log('FULL STORE, state:', state);
      // console.log('FULL STORE, addressName:', addressName);
      // console.log('FULL STORE, addressStreet:', addressStreet);
      // console.log('FULL STORE, addressCountry:', addressCountry);
      // console.log('FULL STORE, addressZip:', addressZip);
      // console.log('FULL STORE, addressCity:', addressCity);
      console.log('FULL STORE, offerInfo:', offerInfo);
      console.log('FULL STORE, podId:', this.podId);



      // exchange supply time value 24 to a visual separator
      if (offerInfo?.supplyTime === '24') {
        offerInfo.supplyTime = '|';
      }
    });
  }

  ngAfterViewInit() {
    this.applyFormTypeClass();
    // Optional: initialer Versuch, falls das h2 schon da ist
    this.tryMovePickupDivs();
    this.tryMoveJournalNoteLabel();
  }

  ngDoCheck() {
    this.applyFormTypeClass();
    if (!this.pickupMoved) {
      this.tryMovePickupDivs();
    }
    this.tryMoveJournalNoteLabel();
  }

  private applyFormTypeClass() {
    const baseRequestForm = document.querySelector('nde-base-request-form');

    if (!baseRequestForm) {
      return;
    }

    const formType = this.hostComponent?.formType;
    const normalizedFormType = typeof formType === 'string' ? formType.trim() : '';
    const normalizedTileType = typeof this.tileType === 'string' ? this.tileType.trim() : '';

    if (this.appliedFormTypeClass) {
      this.renderer.removeClass(baseRequestForm, this.appliedFormTypeClass);
      this.appliedFormTypeClass = null;
    }

    if (this.appliedTileTypeClass) {
      this.renderer.removeClass(baseRequestForm, this.appliedTileTypeClass);
      this.appliedTileTypeClass = null;
    }

    if (!normalizedFormType) {
      if (normalizedTileType) {
        this.renderer.addClass(baseRequestForm, normalizedTileType);
        this.appliedTileTypeClass = normalizedTileType;
      }
      return;
    }

    this.renderer.addClass(baseRequestForm, normalizedFormType);
    this.appliedFormTypeClass = normalizedFormType;

    if (!normalizedTileType) {
      return;
    }

    this.renderer.addClass(baseRequestForm, normalizedTileType);
    this.appliedTileTypeClass = normalizedTileType;
  }

  private tryMovePickupDivs() {
    const formlyForm = document.querySelector('formly-form.rapido-request-form') ?? document.querySelector('formly-form');
    const pickupDivs = this.el.nativeElement.querySelectorAll('.slsp-pickup');
    const stickyHeader = document.querySelector('.request-form .rapido-sticky-request-header');

    if (!formlyForm || !pickupDivs.length || !formlyForm.parentNode) {
      return;
    }

    // Move sticky header before the pickup blocks, and keep the pickup blocks as a block
    // directly after <formly-form>. This avoids dependence on a heading created later.
    const parent = formlyForm.parentNode;
    let anchor = formlyForm.nextSibling;

    if (stickyHeader && stickyHeader.parentNode) {
      parent.insertBefore(stickyHeader, anchor);
      anchor = stickyHeader.nextSibling;
    }

    pickupDivs.forEach((div: HTMLElement) => {
      parent.insertBefore(div, anchor);
      anchor = div.nextSibling;
    });

    this.pickupMoved = true;
  }

  private tryMoveJournalNoteLabel() {
    const noteField = document.querySelector(
      'nde-base-request-form.RapidoPhysicalRequest.physicalJournal formly-field[data-qa="nui.ngrs.request.note"]'
    );
    const customNoteLabel = this.el.nativeElement.querySelector('.slsp-journal-note-label') as HTMLElement | null;

    if (!noteField || !customNoteLabel) {
      return;
    }

    this.renderer.setStyle(customNoteLabel, 'display', 'inline', RendererStyleFlags2.Important);

    if (noteField.contains(customNoteLabel)) {
      return;
    }

    const originalLabelSpan = noteField.querySelector('span');

    if (originalLabelSpan?.parentNode) {
      this.renderer.insertBefore(originalLabelSpan.parentNode, customNoteLabel, originalLabelSpan);
      return;
    }

    this.renderer.insertBefore(noteField, customNoteLabel, noteField.firstChild);
  }
}
