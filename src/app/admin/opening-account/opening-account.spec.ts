import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpeningAccount } from './opening-account';

describe('OpeningAccount', () => {
  let component: OpeningAccount;
  let fixture: ComponentFixture<OpeningAccount>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OpeningAccount]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpeningAccount);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
