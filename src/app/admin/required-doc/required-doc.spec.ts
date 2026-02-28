import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RequiredDoc } from './required-doc';

describe('RequiredDoc', () => {
  let component: RequiredDoc;
  let fixture: ComponentFixture<RequiredDoc>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RequiredDoc]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RequiredDoc);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
