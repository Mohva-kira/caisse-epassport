import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypeDocuments } from './type-documents';

describe('TypeDocuments', () => {
  let component: TypeDocuments;
  let fixture: ComponentFixture<TypeDocuments>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TypeDocuments]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TypeDocuments);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
