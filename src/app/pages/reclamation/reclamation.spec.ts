import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Reclamation } from './reclamation';

describe('Reclamation', () => {
  let component: Reclamation;
  let fixture: ComponentFixture<Reclamation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Reclamation]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Reclamation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
