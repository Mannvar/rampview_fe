import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { DataTableComponent } from './data-table.component';

describe('DataTableComponent', () => {
  let component: DataTableComponent;
  let fixture: ComponentFixture<DataTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataTableComponent, NoopAnimationsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(DataTableComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with default values', () => {
    expect(component.selection).toBe(false);
    expect(component.sortable).toBe(true);
    expect(component.pagination).toBe(true);
    expect(component.pageSize).toBe(25);
  });

  it('should update displayed columns when selection is enabled', () => {
    component.columns = [
      { key: 'name', label: 'Name' },
      { key: 'email', label: 'Email' }
    ];
    component.selection = true;
    component.ngOnInit();

    expect(component.displayedColumns).toContain('select');
    expect(component.displayedColumns).toContain('name');
    expect(component.displayedColumns).toContain('email');
  });

  it('should detect when all rows are selected', () => {
    const testData = [{ id: 1 }, { id: 2 }, { id: 3 }];
    component.data = testData;
    component.ngOnInit();

    testData.forEach(row => component.selectionModel.select(row));

    expect(component.isAllSelected()).toBe(true);
  });

  it('should toggle all rows', () => {
    const testData = [{ id: 1 }, { id: 2 }, { id: 3 }];
    component.data = testData;
    component.ngOnInit();

    component.toggleAllRows();
    expect(component.selectionModel.selected.length).toBe(3);

    component.toggleAllRows();
    expect(component.selectionModel.selected.length).toBe(0);
  });

  it('should emit selection changes', (done) => {
    const testData = [{ id: 1 }, { id: 2 }];
    component.data = testData;
    component.ngOnInit();

    component.selectionChange.subscribe((selected) => {
      expect(selected.length).toBe(1);
      expect(selected[0]).toEqual(testData[0]);
      done();
    });

    component.toggleRow(testData[0]);
  });

  it('should apply cell formatting when format function is provided', () => {
    const column = {
      key: 'amount',
      label: 'Amount',
      format: (value: number) => `$${value.toFixed(2)}`
    };
    const row = { amount: 123.456 };

    const result = component.getCellValue(row, column);
    expect(result).toBe('$123.46');
  });

  it('should handle action visibility', () => {
    const action = {
      label: 'Edit',
      hidden: (row: any) => row.locked,
      handler: () => {}
    };

    expect(component.isActionVisible(action, { locked: false })).toBe(true);
    expect(component.isActionVisible(action, { locked: true })).toBe(false);
  });

  it('should handle action disabled state', () => {
    const action = {
      label: 'Delete',
      disabled: (row: any) => row.protected,
      handler: () => {}
    };

    expect(component.isActionDisabled(action, { protected: false })).toBe(false);
    expect(component.isActionDisabled(action, { protected: true })).toBe(true);
  });

  it('should apply filter to data source', () => {
    component.columns = [
      { key: 'name', label: 'Name' },
      { key: 'email', label: 'Email' }
    ];
    component.data = [
      { name: 'John Doe', email: 'john@example.com' },
      { name: 'Jane Smith', email: 'jane@example.com' }
    ];
    component.ngOnInit();

    component.applyFilter('john');
    expect(component.dataSource.filter).toBe('john');
  });

  it('should clear selection', () => {
    const testData = [{ id: 1 }, { id: 2 }, { id: 3 }];
    component.data = testData;
    component.ngOnInit();

    component.toggleAllRows();
    expect(component.selectionModel.selected.length).toBe(3);

    component.clearSelection();
    expect(component.selectionModel.selected.length).toBe(0);
  });

  it('should return selected rows', () => {
    const testData = [{ id: 1 }, { id: 2 }, { id: 3 }];
    component.data = testData;
    component.ngOnInit();

    component.toggleRow(testData[0]);
    component.toggleRow(testData[2]);

    const selected = component.getSelectedRows();
    expect(selected.length).toBe(2);
    expect(selected).toContain(testData[0]);
    expect(selected).toContain(testData[2]);
  });
});
