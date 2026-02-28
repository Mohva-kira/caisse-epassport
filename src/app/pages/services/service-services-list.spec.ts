import { TestBed } from '@angular/core/testing';

import { ServiceServicesList } from './service-services-list';

describe('ServiceServicesList', () => {
  let service: ServiceServicesList;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ServiceServicesList);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
