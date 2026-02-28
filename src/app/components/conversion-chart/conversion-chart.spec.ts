import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConversionChart } from './conversion-chart';

describe('ConversionChart', () => {
  let component: ConversionChart;
  let fixture: ComponentFixture<ConversionChart>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConversionChart]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConversionChart);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
