import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RecapitulatifModal } from './recapitulatif-modal';

describe('RecapitulatifModal', () => {
  let component: RecapitulatifModal;
  let fixture: ComponentFixture<RecapitulatifModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecapitulatifModal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RecapitulatifModal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
