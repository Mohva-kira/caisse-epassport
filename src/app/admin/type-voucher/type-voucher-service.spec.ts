import { TestBed } from '@angular/core/testing';

import { TypeVoucherService } from './type-voucher-service';

describe('TypeVoucherService', () => {
  let service: TypeVoucherService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TypeVoucherService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
