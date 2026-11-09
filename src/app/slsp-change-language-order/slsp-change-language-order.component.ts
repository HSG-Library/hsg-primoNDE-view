import { Component, Input } from '@angular/core';

@Component({
  selector: 'custom-slsp-change-language-order',
  standalone: true,
  imports: [],
  templateUrl: './slsp-change-language-order.component.html',
  styleUrl: './slsp-change-language-order.component.scss'
})
export class SlspChangeLanguageOrderComponent {
  @Input() hostComponent!: any;

  ngOnInit() {
    //console.log('HOST COMPONENT:', this.hostComponent);

    this.hostComponent.languages[0] = "de";
    this.hostComponent.languages[1] = "fr";
    this.hostComponent.languages[2] = "it";
    this.hostComponent.languages[3] = "en";

  }
}
