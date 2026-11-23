import { AsyncPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { SafeTranslatePipe } from '../pipes/safe-translate.pipe';

@Component({
  selector: 'custom-hsg-landing-poc',
  standalone: true,
  imports: [AsyncPipe, SafeTranslatePipe],
  templateUrl: './hsg-landing-poc.component.html',
  styleUrl: './hsg-landing-poc.component.scss',
})
export class HsgLandingPocComponent {
  public readonly clickCount = signal<number>(0);

  public increaseClickCount(): void {
    this.clickCount.update((count) => count + 1);
  }
}
