import { AsyncPipe } from '@angular/common';
import {
  Component,
  DestroyRef,
  afterNextRender,
  ElementRef,
  inject,
  signal,
} from '@angular/core';
import { SafeTranslatePipe } from '../pipes/safe-translate.pipe';

export const HSG_POC_PLACEHOLDER_ID = 'hsg-poc-placeholder';

@Component({
  selector: 'custom-hsg-landing-placeholder-poc',
  standalone: true,
  imports: [AsyncPipe, SafeTranslatePipe],
  templateUrl: './hsg-landing-placeholder-poc.component.html',
  styleUrl: './hsg-landing-placeholder-poc.component.scss',
})
export class HsgLandingPlaceholderPocComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef);

  public readonly clickCount = signal<number>(0);

  constructor() {
    // Not directly in the constructor: the hook host is an Angular Element, moving it
    // re-triggers its connectedCallback and would create the component again (endless loop).
    afterNextRender(() => this.moveIntoPlaceholder());
  }

  public increaseClickCount(): void {
    this.clickCount.update((count) => count + 1);
  }

  // DOM access is unavoidable: the static homepage HTML is not rendered by Angular,
  // so a hook can't reach into it. We only move our own host element, not shell DOM.
  // The HTML may be inserted after this component is created, so we wait for it.
  private moveIntoPlaceholder(): void {
    if (this.tryMove()) {
      return;
    }
    const observer = new MutationObserver(() => {
      if (this.tryMove()) {
        observer.disconnect();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    this.destroyRef.onDestroy(() => observer.disconnect());
  }

  private tryMove(): boolean {
    const placeholder = document.getElementById(HSG_POC_PLACEHOLDER_ID);
    if (!placeholder) {
      return false;
    }
    placeholder.appendChild(this.hostElement.nativeElement);
    return true;
  }
}
