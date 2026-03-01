import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActivateModal } from './activate-modal';

describe('ActivateModal', () => {
  let component: ActivateModal;
  let fixture: ComponentFixture<ActivateModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActivateModal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ActivateModal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
