import { Component, Input } from '@angular/core';
import { HsgPickupInfoComponent } from '../hsg-pickup-info/hsg-pickup-info.component';
import { RequestFormHostComponent } from '../models/hsg.models';
import {
  HostComponent,
  SlspFeesLinkComponent,
} from '../slsp-fees-link/slsp-fees-link.component';

@Component({
  standalone: true,
  imports: [SlspFeesLinkComponent, HsgPickupInfoComponent],
  selector: 'custom-hsg-nde-base-request-form-top-wrapper',
  styleUrl: './hsg-nde-base-request-form-top-wrapper.component.scss',
  templateUrl: './hsg-nde-base-request-form-top-wrapper.component.html',
})
export class HsgNdeBaseRequestFormTopWrapperComponent {
  @Input() public hostComponent: RequestFormHostComponent & HostComponent = {};
}
