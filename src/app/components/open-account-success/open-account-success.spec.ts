import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpenAccountSuccess } from './open-account-success';

describe('OpenAccountSuccess', () => {
  let component: OpenAccountSuccess;
  let fixture: ComponentFixture<OpenAccountSuccess>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OpenAccountSuccess]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpenAccountSuccess);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
