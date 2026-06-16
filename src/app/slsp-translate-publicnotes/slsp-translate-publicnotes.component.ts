import { Component, Inject, Input, AfterViewInit, Renderer2 } from '@angular/core';
import { Store } from '@ngrx/store';

@Component({
  selector: 'custom-slsp-translate-publicnotes',
  standalone: true,
  templateUrl: './slsp-translate-publicnotes.component.html',
  styleUrls: ['./slsp-translate-publicnotes.component.scss']
})
export class SlspTranslatePublicnotesComponent implements AfterViewInit {
  public store = Inject(Store);

  @Input() hostComponent!: any;


  constructor(private renderer: Renderer2) {}

  ngAfterViewInit() {
    console.log(this.hostComponent);

    const lang = this.hostComponent.translate.store.currentLang;
    const allNotes = {
      de: document.querySelectorAll(".note-de"),
      en: document.querySelectorAll(".note-en"),
      fr: document.querySelectorAll(".note-fr"),
      it: document.querySelectorAll(".note-it")
    };

    Object.entries(allNotes).forEach(([noteLang, elements]) => {
      elements.forEach(el => {
        const container = el.closest('.flex-container-view-it-no-digital');
        if (!container) return;

        if (noteLang !== lang) {
          // Entferne nicht aktuelle Sprach-Elemente und evtl. <br>
          const nextSibling = el.nextSibling;
          if (nextSibling && nextSibling.nodeName === "BR") {
            this.renderer.removeChild(el.parentNode, nextSibling);
          }
          this.renderer.removeChild(el.parentNode, el);
        } else {
          // Entferne vorhandene <br>-Tags im Container
          container.querySelectorAll('br').forEach(br => {
            this.renderer.removeChild(br.parentNode, br);
          });

          // Richtige Positionierung: <span> vor <div.licence-container>
          const licenceDiv = container.querySelector('.licence-container');
          if (licenceDiv) {
            // Falls <span> nicht bereits davor steht, verschiebe es
            const isAfter = el.compareDocumentPosition(licenceDiv) & Node.DOCUMENT_POSITION_FOLLOWING;
            if (isAfter || el.parentElement !== container) {
              this.renderer.insertBefore(container, el, licenceDiv);
            }
          } else {
            // Fallback: wenn kein licenceDiv existiert, füge einfach am Ende ein
            if (el.parentElement !== container) {
              this.renderer.appendChild(container, el);
            }
          }
        }
      });
    });

  }
}
