import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Epassport } from './epassport';

describe('Epassport', () => {
  let component: Epassport;
  let fixture: ComponentFixture<Epassport>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Epassport]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Epassport);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
