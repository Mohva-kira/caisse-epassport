import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypeVoucher } from './type-voucher';

describe('TypeVoucher', () => {
  let component: TypeVoucher;
  let fixture: ComponentFixture<TypeVoucher>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TypeVoucher]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TypeVoucher);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
