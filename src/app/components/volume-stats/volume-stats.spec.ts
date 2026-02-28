import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VolumeStats } from './volume-stats';

describe('VolumeStats', () => {
  let component: VolumeStats;
  let fixture: ComponentFixture<VolumeStats>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VolumeStats]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VolumeStats);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
