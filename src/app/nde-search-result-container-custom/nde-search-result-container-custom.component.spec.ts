import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NdeSearchResultContainerCustomComponent } from './nde-search-result-container-custom.component';

describe('NdeSearchResultContainerCustomComponent', () => {
  let component: NdeSearchResultContainerCustomComponent;
  let fixture: ComponentFixture<NdeSearchResultContainerCustomComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NdeSearchResultContainerCustomComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NdeSearchResultContainerCustomComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
