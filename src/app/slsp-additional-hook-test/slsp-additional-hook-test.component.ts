import { Component, Input } from '@angular/core';

@Component({
  selector: 'custom-slsp-additional-hook-test',
  standalone: true,
  imports: [],
  templateUrl: './slsp-additional-hook-test.component.html',
  styleUrl: './slsp-additional-hook-test.component.scss'
})
export class SlspAdditionalHookTestComponent {
   @Input() hostComponent: any = {};
   ngOnInit(): void {
   //console.log('SlspAdditionalHookTestComponent loaded', this.hostComponent);
   }
}
