import { Component, Input } from '@angular/core';
import { CollectionItemHostComponent, PnxDoc } from '../models/hsg.models';
import { MAX_SHOWN_AUTHORS } from './hsg-collections-show-author.config';

// Same order as the old view: authors first, contributors only as fallback
export function getAuthorNames(pnx: PnxDoc['pnx'] | undefined): string[] {
  const authors = pnx?.addata?.au;
  if (authors?.length) {
    return authors;
  }
  return pnx?.addata?.addau ?? [];
}

@Component({
  selector: 'custom-hsg-collections-show-author',
  standalone: true,
  imports: [],
  templateUrl: './hsg-collections-show-author.component.html',
  styleUrl: './hsg-collections-show-author.component.scss',
})
export class HsgCollectionsShowAuthorComponent {
  @Input() public hostComponent: CollectionItemHostComponent = {};

  public shownAuthors(): string {
    return getAuthorNames(this.hostComponent?.item?.pnx)
      .slice(0, MAX_SHOWN_AUTHORS)
      .join('; ');
  }

  public hasMoreAuthors(): boolean {
    return (
      getAuthorNames(this.hostComponent?.item?.pnx).length > MAX_SHOWN_AUTHORS
    );
  }

  // Native title instead of matTooltip: the Material tooltip showed nothing in the remote module and its
  // aria-describedby ids collided with the shell's (same cdk id prefix in both Angular instances).
  // The text is cut after three authors and after two lines, so the title (browser tooltip) shows everything
  public allAuthors(): string {
    return getAuthorNames(this.hostComponent?.item?.pnx).join('; ');
  }
}
