import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { AllFieldsFormComponent } from './form-dialog.component';
describe('AllFieldsFormComponent', () => {
  let component: AllFieldsFormComponent;
  let fixture: ComponentFixture<AllFieldsFormComponent>;
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [AllFieldsFormComponent],
    }).compileComponents();
  }));
  beforeEach(() => {
    fixture = TestBed.createComponent(AllFieldsFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
