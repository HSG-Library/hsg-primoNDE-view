import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HsgHostStoreSearchComponent } from './hsg-host-store-search.component';

describe('HsgHostStoreSearchComponent', () => {
  let component: HsgHostStoreSearchComponent;
  let fixture: ComponentFixture<HsgHostStoreSearchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HsgHostStoreSearchComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HsgHostStoreSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
