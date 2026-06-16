import { Component } from '@angular/core';

@Component({
  selector: 'custom-slsp-add-backdrop-to-popups',
  standalone: true,
  imports: [],
  templateUrl: './slsp-add-backdrop-to-popups.component.html',
  styleUrl: './slsp-add-backdrop-to-popups.component.scss'
})
export class SlspAddBackdropToPopupsComponent {
  private backdropCreated = false;

  ngDoCheck() {
    // Always check for popup element
    const popupElement = document.querySelector('.cdk-overlay-container .add-label-popup-message, .cdk-overlay-container .favorite-popup-message');

    const overlayContainer = document.querySelector('.cdk-overlay-container');
    if (popupElement && !this.backdropCreated) {
      if (overlayContainer) {
        const existingBackdrop = overlayContainer.querySelector('.cdk-overlay-backdrop');
        if (!existingBackdrop) {
          const backdropElement = document.createElement('div');
          backdropElement.className = 'cdk-overlay-backdrop cdk-overlay-transparent-backdrop cdk-overlay-backdrop-showing';
          overlayContainer.appendChild(backdropElement);
          this.backdropCreated = true;
          //console.log('Backdrop created.');
        } else {
          this.backdropCreated = true;
          //console.log('Backdrop already exists, skipping creation.');
        }
      }
    }

    // Remove backdrop if popup disappears
    if (!popupElement && this.backdropCreated) {
      if (overlayContainer) {
        const existingBackdrop = overlayContainer.querySelector('.cdk-overlay-backdrop');
        if (existingBackdrop) {
          overlayContainer.removeChild(existingBackdrop);
          this.backdropCreated = false;
          //console.log('Backdrop removed.');
        }
      }
    }
  }
}