import { TestBed } from '@angular/core/testing';

import { FeesServices } from './fees-services';

describe('FeesServices', () => {
  let service: FeesServices;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FeesServices);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
