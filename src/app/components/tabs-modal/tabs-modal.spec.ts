import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabsModal } from './tabs-modal';

describe('TabsModal', () => {
  let component: TabsModal;
  let fixture: ComponentFixture<TabsModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabsModal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TabsModal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
