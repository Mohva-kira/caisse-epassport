import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActionsRapid } from './actions-rapid';

describe('ActionsRapid', () => {
  let component: ActionsRapid;
  let fixture: ComponentFixture<ActionsRapid>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActionsRapid]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ActionsRapid);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
