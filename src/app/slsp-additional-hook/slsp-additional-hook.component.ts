import { Component, Input } from '@angular/core';
import { SlspCollapseRelatedComponent } from '../slsp-collapse-related/slsp-collapse-related.component';
import { SlspAdditionalHookTestComponent } from '../slsp-additional-hook-test/slsp-additional-hook-test.component';

@Component({
  selector: 'custom-slsp-additional-hook',
  standalone: true,
  imports: [ SlspCollapseRelatedComponent, SlspAdditionalHookTestComponent ],
  templateUrl: './slsp-additional-hook.component.html',
  styleUrl: './slsp-additional-hook.component.scss'
})
export class SlspAdditionalHookComponent {
 @Input() hostComponent: any = {};
   ngOnInit(): void {
   console.log('SlspAdditionalHookComponent loaded', this.hostComponent);
   }
}
