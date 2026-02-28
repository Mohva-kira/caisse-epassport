import { TestBed } from '@angular/core/testing';

import { DepotServices } from './depot-services';

describe('DepotServices', () => {
  let service: DepotServices;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DepotServices);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
