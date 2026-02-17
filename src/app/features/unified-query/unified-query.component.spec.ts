import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { UnifiedQueryComponent } from './unified-query.component';

describe('UnifiedQueryComponent', () => {
  let component: UnifiedQueryComponent;
  let fixture: ComponentFixture<UnifiedQueryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UnifiedQueryComponent ],
      imports: [ FormsModule ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UnifiedQueryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize dates on init', () => {
    expect(component.startDate).toBeTruthy();
    expect(component.endDate).toBeTruthy();
    expect(component.startTime).toBe('00:00');
    expect(component.endTime).toBe('23:59');
  });

  it('should toggle all severities', () => {
    component.severities.all = true;
    component.toggleAllSeverities();
    expect(component.severities.critical).toBe(true);
    expect(component.severities.urgent).toBe(true);
    expect(component.severities.exception).toBe(true);
    expect(component.severities.normal).toBe(true);
    expect(component.severities.info).toBe(true);
  });

  it('should update severity all when all are checked', () => {
    component.severities.critical = true;
    component.severities.urgent = true;
    component.severities.exception = true;
    component.severities.normal = true;
    component.severities.info = true;
    component.updateSeverityAll();
    expect(component.severities.all).toBe(true);
  });

  it('should toggle all columns', () => {
    component.optionalColumnsAll = true;
    component.toggleAllColumns();
    expect(Object.values(component.optionalColumns).every(val => val)).toBe(true);
  });

  it('should toggle dropdown', () => {
    component.toggleDropdown('acars');
    expect(component.expandedDropdowns.acars).toBe(true);
    component.toggleDropdown('acars');
    expect(component.expandedDropdowns.acars).toBe(false);
  });

  it('should toggle code selection', () => {
    const testCode = 'TEST123';
    component.toggleCode(component.acarsSelection, testCode);
    expect(component.acarsSelection.selectedCodes).toContain(testCode);
    component.toggleCode(component.acarsSelection, testCode);
    expect(component.acarsSelection.selectedCodes).not.toContain(testCode);
  });
});
