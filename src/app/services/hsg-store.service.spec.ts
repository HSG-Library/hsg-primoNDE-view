import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { HsgStoreService } from './hsg-store.service';

describe('HsgStoreService', () => {
  let service: HsgStoreService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideMockStore({ initialState: {} })],
    });
    service = TestBed.inject(HsgStoreService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
