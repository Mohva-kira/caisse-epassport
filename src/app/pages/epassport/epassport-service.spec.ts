import { TestBed } from '@angular/core/testing';

import { EpassportService } from './epassport-service';

describe('EpassportService', () => {
  let service: EpassportService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EpassportService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
