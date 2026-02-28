import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgentService } from './agent-service';

describe('AgentService', () => {
  let component: AgentService;
  let fixture: ComponentFixture<AgentService>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AgentService]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AgentService);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
