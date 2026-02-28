import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpenAccountModal } from './open-account-modal';

describe('OpenAccountModal', () => {
  let component: OpenAccountModal;
  let fixture: ComponentFixture<OpenAccountModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OpenAccountModal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpenAccountModal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
