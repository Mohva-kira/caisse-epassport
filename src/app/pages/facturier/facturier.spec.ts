import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Facturier } from './facturier';

describe('Facturier', () => {
  let component: Facturier;
  let fixture: ComponentFixture<Facturier>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Facturier]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Facturier);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
