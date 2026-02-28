import { TestBed } from '@angular/core/testing';

import { OperationServices } from './operation-services';

describe('OperationServices', () => {
  let service: OperationServices;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(OperationServices);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
