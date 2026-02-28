import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FaturierList } from './faturier-list';

describe('FaturierList', () => {
  let component: FaturierList;
  let fixture: ComponentFixture<FaturierList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FaturierList]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FaturierList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
