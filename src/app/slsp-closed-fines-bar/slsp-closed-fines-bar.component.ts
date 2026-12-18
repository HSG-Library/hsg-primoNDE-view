import { Component, Inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Store } from '@ngrx/store';

@Component({
  selector: 'custom-slsp-closed-fines-bar',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './slsp-closed-fines-bar.component.html',
  styleUrl: './slsp-closed-fines-bar.component.scss'
})
export class SlspClosedFinesBarComponent {
  public store = Inject(Store);

  @Input() hostComponent!: any;

  hasClosedFineType(): boolean {
    return this.hostComponent?.results?.some((result: any) => result.fineType === 'CLOSED');
  }
}