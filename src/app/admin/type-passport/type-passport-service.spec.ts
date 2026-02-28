import { TestBed } from '@angular/core/testing';

import { TypePassportService } from './type-passport-service';

describe('TypePassportService', () => {
  let service: TypePassportService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TypePassportService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
