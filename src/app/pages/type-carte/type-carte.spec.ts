import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypeCarte } from './type-carte';

describe('TypeCarte', () => {
  let component: TypeCarte;
  let fixture: ComponentFixture<TypeCarte>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TypeCarte]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TypeCarte);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
