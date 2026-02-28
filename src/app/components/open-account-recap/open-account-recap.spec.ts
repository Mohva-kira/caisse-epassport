import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpenAccountRecap } from './open-account-recap';

describe('OpenAccountRecap', () => {
  let component: OpenAccountRecap;
  let fixture: ComponentFixture<OpenAccountRecap>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OpenAccountRecap]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpenAccountRecap);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
