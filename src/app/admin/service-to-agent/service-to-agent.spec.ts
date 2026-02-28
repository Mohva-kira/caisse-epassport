import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceToAgent } from './service-to-agent';

describe('ServiceToAgent', () => {
  let component: ServiceToAgent;
  let fixture: ComponentFixture<ServiceToAgent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceToAgent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ServiceToAgent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
