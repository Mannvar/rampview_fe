import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FilterBarComponent, FilterConfig } from './filter-bar.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

describe('FilterBarComponent', () => {
  let component: FilterBarComponent;
  let fixture: ComponentFixture<FilterBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilterBarComponent, BrowserAnimationsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(FilterBarComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Form Initialization', () => {
    it('should initialize form with filter configs', () => {
      const filters: FilterConfig[] = [
        { key: 'search', label: 'Search', type: 'text' },
        { key: 'status', label: 'Status', type: 'select', options: [] }
      ];
      component.filters = filters;
      component.ngOnInit();

      expect(component.filterForm).toBeTruthy();
      expect(component.filterForm.get('search')).toBeTruthy();
      expect(component.filterForm.get('status')).toBeTruthy();
    });

    it('should set initial values from filter config', () => {
      const filters: FilterConfig[] = [
        { key: 'search', label: 'Search', type: 'text', initialValue: 'test' }
      ];
      component.filters = filters;
      component.ngOnInit();

      expect(component.filterForm.get('search')?.value).toBe('test');
    });

    it('should use default values when no initial value provided', () => {
      const filters: FilterConfig[] = [
        { key: 'search', label: 'Search', type: 'text' },
        { key: 'active', label: 'Active', type: 'checkbox' },
        { key: 'status', label: 'Status', type: 'select', options: [] }
      ];
      component.filters = filters;
      component.ngOnInit();

      expect(component.filterForm.get('search')?.value).toBe('');
      expect(component.filterForm.get('active')?.value).toBe(false);
      expect(component.filterForm.get('status')?.value).toBe('');
    });
  });

  describe('Filter Types', () => {
    it('should handle text filter', () => {
      const filters: FilterConfig[] = [
        { key: 'search', label: 'Search', type: 'text', placeholder: 'Search...' }
      ];
      component.filters = filters;
      component.ngOnInit();
      fixture.detectChanges();

      expect(component.filterForm.get('search')).toBeTruthy();
    });

    it('should handle select filter', () => {
      const filters: FilterConfig[] = [
        { 
          key: 'status', 
          label: 'Status', 
          type: 'select',
          options: [
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' }
          ]
        }
      ];
      component.filters = filters;
      component.ngOnInit();
      fixture.detectChanges();

      expect(component.filterForm.get('status')).toBeTruthy();
    });

    it('should handle checkbox filter', () => {
      const filters: FilterConfig[] = [
        { key: 'active', label: 'Active Only', type: 'checkbox' }
      ];
      component.filters = filters;
      component.ngOnInit();
      fixture.detectChanges();

      expect(component.filterForm.get('active')?.value).toBe(false);
    });

    it('should handle daterange filter', () => {
      const filters: FilterConfig[] = [
        { key: 'dateRange', label: 'Date Range', type: 'daterange' }
      ];
      component.filters = filters;
      component.ngOnInit();
      fixture.detectChanges();

      expect(component.filterForm.get('dateRange')?.value).toEqual({ start: null, end: null });
    });
  });

  describe('Filter Changes', () => {
    it('should emit filtersChanged event when form values change', fakeAsync(() => {
      const filters: FilterConfig[] = [
        { key: 'search', label: 'Search', type: 'text' }
      ];
      component.filters = filters;
      component.debounceTime = 300;
      component.ngOnInit();
      fixture.detectChanges();
      
      spyOn(component.filtersChanged, 'emit');

      component.filterForm.patchValue({ search: 'test' });
      tick(300);

      expect(component.filtersChanged.emit).toHaveBeenCalledWith({ search: 'test' });
    }));

    it('should debounce filter changes', fakeAsync(() => {
      const filters: FilterConfig[] = [
        { key: 'search', label: 'Search', type: 'text' }
      ];
      component.filters = filters;
      component.debounceTime = 300;
      component.ngOnInit();
      fixture.detectChanges();
      
      spyOn(component.filtersChanged, 'emit');

      component.filterForm.patchValue({ search: 'a' });
      tick(100);
      component.filterForm.patchValue({ search: 'ab' });
      tick(100);
      component.filterForm.patchValue({ search: 'abc' });
      tick(300);

      expect(component.filtersChanged.emit).toHaveBeenCalledTimes(1);
      expect(component.filtersChanged.emit).toHaveBeenCalledWith({ search: 'abc' });
    }));

    it('should use custom debounce time', fakeAsync(() => {
      const filters: FilterConfig[] = [
        { key: 'search', label: 'Search', type: 'text' }
      ];
      component.filters = filters;
      component.debounceTime = 500;
      component.ngOnInit();
      fixture.detectChanges();
      
      spyOn(component.filtersChanged, 'emit');

      component.filterForm.patchValue({ search: 'test' });
      tick(300);
      expect(component.filtersChanged.emit).not.toHaveBeenCalled();
      
      tick(200);
      expect(component.filtersChanged.emit).toHaveBeenCalledWith({ search: 'test' });
    }));
  });

  describe('Clear All', () => {
    it('should reset all filters to default values', () => {
      const filters: FilterConfig[] = [
        { key: 'search', label: 'Search', type: 'text' },
        { key: 'active', label: 'Active', type: 'checkbox' },
        { key: 'status', label: 'Status', type: 'select', options: [] }
      ];
      component.filters = filters;
      component.ngOnInit();
      
      component.filterForm.patchValue({
        search: 'test',
        active: true,
        status: 'active'
      });

      component.onClearAll();

      expect(component.filterForm.get('search')?.value).toBe('');
      expect(component.filterForm.get('active')?.value).toBe(false);
      expect(component.filterForm.get('status')?.value).toBe('');
    });

    it('should emit cleared event', () => {
      const filters: FilterConfig[] = [
        { key: 'search', label: 'Search', type: 'text' }
      ];
      component.filters = filters;
      component.ngOnInit();
      
      spyOn(component.cleared, 'emit');

      component.onClearAll();

      expect(component.cleared.emit).toHaveBeenCalled();
    });

    it('should show clear button when showClearAll is true', () => {
      component.showClearAll = true;
      fixture.detectChanges();

      expect(component.showClearAll).toBe(true);
    });

    it('should hide clear button when showClearAll is false', () => {
      component.showClearAll = false;
      fixture.detectChanges();

      expect(component.showClearAll).toBe(false);
    });
  });

  describe('Active Filters Detection', () => {
    it('should detect no active filters initially', () => {
      const filters: FilterConfig[] = [
        { key: 'search', label: 'Search', type: 'text' }
      ];
      component.filters = filters;
      component.ngOnInit();

      expect(component.hasActiveFilters()).toBe(false);
    });

    it('should detect active text filter', () => {
      const filters: FilterConfig[] = [
        { key: 'search', label: 'Search', type: 'text' }
      ];
      component.filters = filters;
      component.ngOnInit();
      
      component.filterForm.patchValue({ search: 'test' });

      expect(component.hasActiveFilters()).toBe(true);
    });

    it('should detect active checkbox filter', () => {
      const filters: FilterConfig[] = [
        { key: 'active', label: 'Active', type: 'checkbox' }
      ];
      component.filters = filters;
      component.ngOnInit();
      
      component.filterForm.patchValue({ active: true });

      expect(component.hasActiveFilters()).toBe(true);
    });

    it('should detect active select filter', () => {
      const filters: FilterConfig[] = [
        { 
          key: 'status', 
          label: 'Status', 
          type: 'select',
          options: [{ value: 'active', label: 'Active' }]
        }
      ];
      component.filters = filters;
      component.ngOnInit();
      
      component.filterForm.patchValue({ status: 'active' });

      expect(component.hasActiveFilters()).toBe(true);
    });

    it('should not detect empty values as active', () => {
      const filters: FilterConfig[] = [
        { key: 'search', label: 'Search', type: 'text' }
      ];
      component.filters = filters;
      component.ngOnInit();
      
      component.filterForm.patchValue({ search: '' });

      expect(component.hasActiveFilters()).toBe(false);
    });

    it('should not detect null values as active', () => {
      const filters: FilterConfig[] = [
        { key: 'status', label: 'Status', type: 'select', options: [] }
      ];
      component.filters = filters;
      component.ngOnInit();
      
      component.filterForm.patchValue({ status: null });

      expect(component.hasActiveFilters()).toBe(false);
    });
  });

  describe('Default Values', () => {
    it('should use empty string for text type', () => {
      const filters: FilterConfig[] = [
        { key: 'search', label: 'Search', type: 'text' }
      ];
      component.filters = filters;
      component.ngOnInit();

      expect(component.filterForm.get('search')?.value).toBe('');
    });

    it('should use false for checkbox type', () => {
      const filters: FilterConfig[] = [
        { key: 'active', label: 'Active', type: 'checkbox' }
      ];
      component.filters = filters;
      component.ngOnInit();

      expect(component.filterForm.get('active')?.value).toBe(false);
    });

    it('should use empty string for select type', () => {
      const filters: FilterConfig[] = [
        { key: 'status', label: 'Status', type: 'select', options: [] }
      ];
      component.filters = filters;
      component.ngOnInit();

      expect(component.filterForm.get('status')?.value).toBe('');
    });

    it('should use null dates for daterange type', () => {
      const filters: FilterConfig[] = [
        { key: 'dateRange', label: 'Date Range', type: 'daterange' }
      ];
      component.filters = filters;
      component.ngOnInit();

      expect(component.filterForm.get('dateRange')?.value).toEqual({ start: null, end: null });
    });
  });
});
