import { Component, Inject, Input, ElementRef, AfterViewInit, Renderer2 } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Store } from '@ngrx/store';

@Component({
  selector: 'custom-slsp-login-box-links',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './slsp-login-box-links.component.html',
  styleUrl: './slsp-login-box-links.component.scss'
})
export class SlspLoginBoxLinksComponent implements AfterViewInit {

  public Store = Inject(Store);
  @Input() private hostComponent!: any;
  public lang!: string; // <--- Property hinzufügen


  constructor(private el: ElementRef, private renderer: Renderer2) {}

  ngOnInit() {
    this.lang = this.hostComponent.translate.store.currentLang;

    //console.log('host component', this.hostComponent);
    //console.log('current lang', this.lang);

  }

  ngAfterViewInit() {
    // Warte kurz, bis das Dialog gerendert ist
    setTimeout(() => {
      // Finde das Dialog-Element
      const dialog = document.querySelector('.login-form');
      if (dialog) {
        // Hole die Links aus deiner Komponente
        const links = this.el.nativeElement;
        // Füge die Links vor dem Abbrechen-Button ein
        const actions = dialog.querySelector('.mat-mdc-dialog-actions:nth-child(1)');
        if (actions && actions.parentNode) {
          actions.parentNode.insertBefore(links, actions);
        }
      }
    }, 100);
  }
}