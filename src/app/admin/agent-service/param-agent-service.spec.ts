import { TestBed } from '@angular/core/testing';

import { ParamAgentService } from './param-agent-service';

describe('ParamAgentService', () => {
  let service: ParamAgentService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ParamAgentService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
