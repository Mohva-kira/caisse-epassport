import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypePassport } from './type-passport';

describe('TypePassport', () => {
  let component: TypePassport;
  let fixture: ComponentFixture<TypePassport>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TypePassport]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TypePassport);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
