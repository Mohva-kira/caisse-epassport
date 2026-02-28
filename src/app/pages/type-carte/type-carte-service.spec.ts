import { TestBed } from '@angular/core/testing';

import { TypeCarteService } from './type-carte-service';

describe('TypeCarteService', () => {
  let service: TypeCarteService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TypeCarteService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
