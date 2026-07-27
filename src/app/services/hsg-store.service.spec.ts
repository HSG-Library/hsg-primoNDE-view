import { TestBed } from '@angular/core/testing';

import { HsgStoreService } from './hsg-store.service';

describe('HsgStoreService', () => {
  let service: HsgStoreService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(HsgStoreService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
