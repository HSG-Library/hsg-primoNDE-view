import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlspCollectionIdComponent } from './slsp-collection-id.component';

describe('SlspCollectionIdComponent', () => {
  let component: SlspCollectionIdComponent;
  let fixture: ComponentFixture<SlspCollectionIdComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspCollectionIdComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SlspCollectionIdComponent);
    component = fixture.componentInstance;
  });

  it('sets the collection id only on the list item containing its collection', () => {
    const listItem = document.createElement('li');
    const collection = document.createElement('nde-collection-discovery-gallery-collection');
    const otherCollection = document.createElement('nde-collection-discovery-gallery-collection');
    listItem.appendChild(collection);
    collection.appendChild(fixture.nativeElement);
    document.body.appendChild(otherCollection);
    component.hostComponent = { collection: { pid: { value: 'collection-1' } } };

    fixture.detectChanges();

    expect(listItem.getAttribute('collection-id')).toBe('collection-1');
    expect(collection.hasAttribute('collection-id')).toBeFalse();
    expect(otherCollection.hasAttribute('collection-id')).toBeFalse();

    listItem.remove();
    otherCollection.remove();
  });
});
