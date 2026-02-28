import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalSkeleton } from './modal-skeleton';

describe('ModalSkeleton', () => {
  let component: ModalSkeleton;
  let fixture: ComponentFixture<ModalSkeleton>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalSkeleton]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModalSkeleton);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
