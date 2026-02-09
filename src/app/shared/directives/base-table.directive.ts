import { Directive, AfterViewInit, OnDestroy } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, Sort } from '@angular/material/sort';
import { DataExportService } from '../services/data-export.service';
import { TableSortService, SortState } from '../../core/services/table-sort.service';
import { Subject, takeUntil } from 'rxjs';

/**
 * Base directive for components with paginated tables
 * Provides common functionality for pagination, sorting, and data management
 * Supports both client-side and server-side (global) sorting
 */
@Directive()
export abstract class BaseTableDirective<T> implements AfterViewInit, OnDestroy {
  // Derived classes should provide paginator and sort through ViewChild or getter
  abstract paginator: MatPaginator | undefined;
  sort?: MatSort;

  dataSource = new MatTableDataSource<T>([]);
  
  // Global sorting support
  protected useGlobalSort = false; // Set to true in derived classes for server-side sorting
  protected tableId = ''; // Set unique ID in derived classes for sort state persistence
  
  protected destroy$ = new Subject<void>();
  
  protected constructor(
    protected exportService: DataExportService,
    protected tableSortService?: TableSortService
  ) {}

  ngAfterViewInit(): void {
    this.setupPaginator();
    this.setupSort();
    
    // Restore sort state if using global sort
    if (this.useGlobalSort && this.tableId && this.tableSortService) {
      const savedState = this.tableSortService.restoreSortState(this.tableId);
      if (savedState && this.sort) {
        this.sort.active = savedState.active;
        this.sort.direction = savedState.direction;
      }
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Setup paginator connection
   */
  protected setupPaginator(): void {
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
    }
  }

  /**
   * Setup sort connection
   * For global sort, disables client-side sorting
   */
  protected setupSort(): void {
    if (this.sort) {
      if (this.useGlobalSort) {
        // Disable client-side sorting for global sort
        this.dataSource.sort = null;
        
        // Listen to sort changes and trigger data reload
        this.sort.sortChange.pipe(takeUntil(this.destroy$)).subscribe((sort: Sort) => {
          this.onSortChange(sort);
        });
      } else {
        // Enable client-side sorting
        this.dataSource.sort = this.sort;
      }
    }
  }

  /**
   * Handle sort change for global sorting
   * Override in derived classes to reload data from server
   */
  protected onSortChange(sort: Sort): void {
    if (this.useGlobalSort && this.tableSortService && this.tableId) {
      // Save sort state
      this.tableSortService.setSortState(this.tableId, {
        active: sort.active,
        direction: sort.direction
      });
      
      // Reset to first page when sorting changes
      if (this.paginator) {
        this.paginator.pageIndex = 0;
      }
      
      // Derived classes should override this to reload data
      console.warn('onSortChange should be overridden in derived class to reload data');
    }
  }

  /**
   * Get current sort parameters for API calls
   */
  protected getSortParams(): { sortBy?: string; sortOrder?: 'asc' | 'desc' } {
    if (!this.useGlobalSort || !this.tableSortService || !this.tableId) {
      return {};
    }
    
    const sortState = this.tableSortService.getCurrentSortState(this.tableId);
    return this.tableSortService.toQueryParams(sortState);
  }

  /**
   * Connect paginator to datasource after data load
   */
  protected connectPaginator(): void {
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
      this.paginator.firstPage();
    }
  }

  /**
   * Update data in the datasource
   */
  protected updateData(data: T[]): void {
    this.dataSource.data = data;
    if (!this.useGlobalSort) {
      // Only connect paginator for client-side pagination
      this.connectPaginator();
    }
  }

  /**
   * Clear all data
   */
  protected clearData(): void {
    this.dataSource.data = [];
  }

  /**
   * Get current data from datasource
   */
  protected getData(): T[] {
    return this.dataSource.data;
  }

  /**
   * Get total record count
   */
  get totalRecords(): number {
    return this.dataSource.data.length;
  }

  /**
   * Abstract method to define columns for export
   */
  protected abstract getExportColumns(): string[];

  /**
   * Abstract method to define export filename prefix
   */
  protected abstract getExportFilenamePrefix(): string;

  /**
   * Handle export based on format
   */
  onExport(format: string): void {
    const data = this.getData();
    const columns = this.getExportColumns();
    const filename = this.exportService.generateFilename(this.getExportFilenamePrefix());

    switch (format) {
      case 'csv':
      case 'excel':
        this.exportService.exportToCSV(data, columns, filename);
        break;
      case 'json':
        this.exportService.exportToJSON(data, filename);
        break;
      case 'xml':
        this.exportService.exportToXML(data, columns, filename);
        break;
      case 'pdf':
        this.exportService.exportToPDF(data, columns, this.getExportTitle());
        break;
    }
  }

  /**
   * Get export title for PDF
   */
  protected getExportTitle(): string {
    return this.getExportFilenamePrefix().replace(/_/g, ' ').toUpperCase();
  }
}
