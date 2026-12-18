import { Component, ElementRef, Input, inject } from '@angular/core';

@Component({
  selector: 'custom-slsp-collection-id',
  standalone: true,
  imports: [],
  templateUrl: './slsp-collection-id.component.html',
  styleUrl: './slsp-collection-id.component.scss'
})
export class SlspCollectionIdComponent {

  @Input() hostComponent!: any;
  private readonly elementRef = inject(ElementRef<HTMLElement>);

  ngOnInit() {
    //console.log('hostComponent:', this.hostComponent);

    const collectionPid = this.hostComponent?.collection?.pid?.value;
    const collectionElement = this.elementRef.nativeElement.closest(
      'nde-collection-discovery-gallery-collection'
    );
    const listItem = collectionElement?.closest('li');
    if (collectionPid != null && listItem) {
      listItem.setAttribute('collection-id', String(collectionPid));
    }
  }

}
