import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypePieces } from './type-pieces';

describe('TypePieces', () => {
  let component: TypePieces;
  let fixture: ComponentFixture<TypePieces>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TypePieces]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TypePieces);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
