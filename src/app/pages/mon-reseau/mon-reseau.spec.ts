import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MonReseau } from './mon-reseau';

describe('MonReseau', () => {
  let component: MonReseau;
  let fixture: ComponentFixture<MonReseau>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MonReseau]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MonReseau);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
