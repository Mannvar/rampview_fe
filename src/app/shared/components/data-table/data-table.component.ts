import {
  Component,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  ChangeDetectionStrategy,
  OnInit,
  AfterViewInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource, MatTable } from '@angular/material/table';
import { MatSortModule, MatSort, Sort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { SelectionModel } from '@angular/cdk/collections';
import { CdkVirtualScrollViewport, ScrollingModule } from '@angular/cdk/scrolling';

export interface DataTableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
  format?: (value: any, row: any) => string;
  cellClass?: string | ((row: any) => string);
}

export interface DataTableAction {
  label: string;
  icon?: string;
  color?: 'primary' | 'accent' | 'warn';
  tooltip?: string;
  disabled?: (row: any) => boolean;
  hidden?: (row: any) => boolean;
  handler: (row: any) => void;
}

/**
 * DataTable Component
 * 
 * Feature-rich wrapper around Angular Material Table with:
 * - Selection (single/multi with checkboxes)
 * - Sorting (single/multi-column)
 * - Pagination (client-side and server-side)
 * - Virtual scrolling for large datasets
 * - Export functionality (CSV/Excel)
 * - Row actions menu
 * - Empty state
 * - Loading state
 * - Sticky header
 * - Responsive design
 * 
 * @example
 * <app-data-table
 *   [data]="users"
 *   [columns]="userColumns"
 *   [selection]="true"
 *   [pagination]="true"
 *   [pageSize]="25"
 *   [sortable]="true"
 *   [exportable]="true"
 *   (selectionChange)="onSelectionChange($event)"
 *   (sortChange)="onSort($event)"
 *   (pageChange)="onPageChange($event)">
 * </app-data-table>
 */
@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatCheckboxModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    ScrollingModule
  ],
  templateUrl: './data-table.component.html',
  styleUrls: ['./data-table.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DataTableComponent implements OnInit, AfterViewInit {
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatTable) table!: MatTable<any>;
  @ViewChild(CdkVirtualScrollViewport) viewport!: CdkVirtualScrollViewport;

  /** Table data */
  @Input() data: any[] = [];

  /** Column definitions */
  @Input() columns: DataTableColumn[] = [];

  /** Row actions (displayed in actions column) */
  @Input() actions: DataTableAction[] = [];

  /** Enable row selection */
  @Input() selection = false;

  /** Selection mode: 'single' or 'multiple' */
  @Input() selectionMode: 'single' | 'multiple' = 'multiple';

  /** Enable sorting */
  @Input() sortable = true;

  /** Enable pagination */
  @Input() pagination = true;

  /** Page size options */
  @Input() pageSizeOptions = [10, 25, 50, 100];

  /** Default page size */
  @Input() pageSize = 25;

  /** Total count for server-side pagination */
  @Input() totalCount?: number;

  /** Enable virtual scrolling (for large datasets) */
  @Input() virtualScroll = false;

  /** Virtual scroll item height in pixels */
  @Input() itemHeight = 48;

  /** Enable export functionality */
  @Input() exportable = false;

  /** Export filename prefix */
  @Input() exportFilename = 'data';

  /** Sticky header */
  @Input() stickyHeader = true;

  /** Loading state */
  @Input() loading = false;

  /** Empty state message */
  @Input() emptyMessage = 'No data available';

  /** Row click enabled */
  @Input() rowClickEnabled = false;

  /** Track by function for performance */
  @Input() trackByFn: (index: number, item: any) => any = (index) => index;

  /** Emitted when selection changes */
  @Output() selectionChange = new EventEmitter<any[]>();

  /** Emitted when sort changes */
  @Output() sortChange = new EventEmitter<Sort>();

  /** Emitted when page changes */
  @Output() pageChange = new EventEmitter<PageEvent>();

  /** Emitted when row is clicked */
  @Output() rowClick = new EventEmitter<any>();

  /** Emitted when export is triggered */
  @Output() exportData = new EventEmitter<void>();

  dataSource!: MatTableDataSource<any>;
  selectionModel!: SelectionModel<any>;
  displayedColumns: string[] = [];

  ngOnInit(): void {
    this.initializeDataSource();
    this.initializeSelection();
    this.updateDisplayedColumns();
  }

  ngAfterViewInit(): void {
    if (this.sort && this.sortable) {
      this.dataSource.sort = this.sort;
    }
    if (this.paginator && this.pagination && !this.totalCount) {
      this.dataSource.paginator = this.paginator;
    }
  }

  private initializeDataSource(): void {
    this.dataSource = new MatTableDataSource(this.data);
    
    // Custom filter predicate if needed
    this.dataSource.filterPredicate = (data: any, filter: string) => {
      const searchStr = filter.toLowerCase();
      return this.columns.some(col => {
        const value = this.getCellValue(data, col);
        return value?.toString().toLowerCase().includes(searchStr);
      });
    };
  }

  private initializeSelection(): void {
    this.selectionModel = new SelectionModel<any>(
      this.selectionMode === 'multiple',
      []
    );
    
    this.selectionModel.changed.subscribe(() => {
      this.selectionChange.emit(this.selectionModel.selected);
    });
  }

  private updateDisplayedColumns(): void {
    this.displayedColumns = [];
    
    if (this.selection) {
      this.displayedColumns.push('select');
    }
    
    this.displayedColumns.push(...this.columns.map(col => col.key));
    
    if (this.actions.length > 0) {
      this.displayedColumns.push('actions');
    }
  }

  /** Check if all rows are selected */
  isAllSelected(): boolean {
    const numSelected = this.selectionModel.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows && numRows > 0;
  }

  /** Toggle all rows selection */
  toggleAllRows(): void {
    if (this.isAllSelected()) {
      this.selectionModel.clear();
    } else {
      this.dataSource.data.forEach(row => this.selectionModel.select(row));
    }
  }

  /** Check if some but not all rows are selected */
  isIndeterminate(): boolean {
    const numSelected = this.selectionModel.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected > 0 && numSelected < numRows;
  }

  /** Toggle single row selection */
  toggleRow(row: any): void {
    this.selectionModel.toggle(row);
  }

  /** Handle row click */
  onRowClick(row: any, event: MouseEvent): void {
    if (this.rowClickEnabled && !this.isClickOnActionButton(event)) {
      this.rowClick.emit(row);
    }
  }

  private isClickOnActionButton(event: MouseEvent): boolean {
    let target = event.target as HTMLElement;
    while (target) {
      if (target.classList.contains('action-button') || 
          target.classList.contains('mat-mdc-checkbox')) {
        return true;
      }
      target = target.parentElement as HTMLElement;
    }
    return false;
  }

  /** Handle sort change */
  onSortChange(sort: Sort): void {
    this.sortChange.emit(sort);
  }

  /** Handle page change */
  onPageChange(event: PageEvent): void {
    this.pageChange.emit(event);
  }

  /** Get cell value for a column */
  getCellValue(row: any, column: DataTableColumn): any {
    const value = row[column.key];
    if (column.format) {
      return column.format(value, row);
    }
    return value;
  }

  /** Get cell class for a column */
  getCellClass(row: any, column: DataTableColumn): string {
    if (!column.cellClass) return '';
    if (typeof column.cellClass === 'function') {
      return column.cellClass(row);
    }
    return column.cellClass;
  }

  /** Check if action should be shown */
  isActionVisible(action: DataTableAction, row: any): boolean {
    if (action.hidden) {
      return !action.hidden(row);
    }
    return true;
  }

  /** Check if action is disabled */
  isActionDisabled(action: DataTableAction, row: any): boolean {
    if (action.disabled) {
      return action.disabled(row);
    }
    return false;
  }

  /** Execute action handler */
  executeAction(action: DataTableAction, row: any, event: Event): void {
    event.stopPropagation();
    if (!this.isActionDisabled(action, row)) {
      action.handler(row);
    }
  }

  /** Trigger export */
  onExport(): void {
    this.exportData.emit();
  }

  /** Apply filter to data source */
  applyFilter(filterValue: string): void {
    this.dataSource.filter = filterValue.trim().toLowerCase();
    
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  /** Refresh table data */
  refresh(): void {
    this.dataSource.data = [...this.data];
    this.table.renderRows();
  }

  /** Clear selection */
  clearSelection(): void {
    this.selectionModel.clear();
  }

  /** Get selected rows */
  getSelectedRows(): any[] {
    return this.selectionModel.selected;
  }
}
