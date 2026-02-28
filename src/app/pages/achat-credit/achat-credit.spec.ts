import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AchatCredit } from './achat-credit';

describe('AchatCredit', () => {
  let component: AchatCredit;
  let fixture: ComponentFixture<AchatCredit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AchatCredit]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AchatCredit);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
