import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CardServiceAdmin } from './card-service-admin';

describe('CardServiceAdmin', () => {
  let component: CardServiceAdmin;
  let fixture: ComponentFixture<CardServiceAdmin>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardServiceAdmin]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CardServiceAdmin);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
