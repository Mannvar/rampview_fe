import { Component, OnInit, ViewChild, AfterViewInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, Sort } from '@angular/material/sort';
import { Observable, BehaviorSubject, combineLatest, of, Subject } from 'rxjs';
import { map, takeUntil, shareReplay } from 'rxjs/operators';
import { ReferenceDataService } from '../../../../core/services/reference-data.service';
import { ReferenceDataItem } from '../../../../core/models/reference-data.models';
import { DisplayColumnsService, DisplayColumn, DisplayOptions } from '../../../../core/services/display-columns.service';
import { AlertService } from '../../../../core/services/alert.service';
import { TableSortService } from '../../../../core/services/table-sort.service';

import { BreadcrumbItem } from '../../../../shared/components/breadcrumb/breadcrumb.component';
interface StationAlert {
  alertType: string;
  alertTimestamp: string;
  station: string;
  priority: string;
  alertMessage: string;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  status: string;
}

@Component({
  selector: 'app-station-alerts',
  templateUrl: './station-alerts.component.html',
  styleUrls: ['./station-alerts.component.scss']
})
export class StationAlertsComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() breadcrumbMenu: string = '';
  @Input() breadcrumbPage: string = '';
  @Output() backClicked = new EventEmitter<void>();
  get breadcrumbItems(): BreadcrumbItem[] {
    const items: BreadcrumbItem[] = [];
    if (this.breadcrumbMenu) {
      items.push({ label: this.breadcrumbMenu });
    }
    if (this.breadcrumbPage) {
      items.push({ label: this.breadcrumbPage });
    }
    return items;
  }


  searchForm!: FormGroup;
  loading = false;
  resultsSubmitted = false;  searchCriteriaCollapsed = false;  dataSource = new MatTableDataSource<StationAlert>([]);
  displayedColumns: string[] = ['alertTimestamp', 'alertType', 'station', 'priority', 'alertMessage', 'status'];
  displayOptionsExpanded = true;
  displayOptionsCollapsed = false;
  private destroy$ = new Subject<void>();
  private sortSubscriptionInitialized = false;
  private savedScrollPosition = 0;
  
  private alertTypeSearchTextSubject = new BehaviorSubject<string>('');
  private regionSearchTextSubject = new BehaviorSubject<string>('');
  alertTypes$!: Observable<ReferenceDataItem[]>;
  regions$!: Observable<ReferenceDataItem[]>;
  sortedAlertTypes$!: Observable<ReferenceDataItem[]>;
  sortedRegions$!: Observable<ReferenceDataItem[]>;
  
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort, { static: false }) sort!: MatSort;

  // Table sorting
  private readonly TABLE_ID = 'station-alerts-table';

  get alertTypeSearchText(): string {
    return this.alertTypeSearchTextSubject.value;
  }

  set alertTypeSearchText(value: string) {
    this.alertTypeSearchTextSubject.next(value);
  }

  get regionSearchText(): string {
    return this.regionSearchTextSubject.value;
  }

  set regionSearchText(value: string) {
    this.regionSearchTextSubject.next(value);
  }

  // Priority options
  priorities = [
    { value: 'critical', label: 'Critical', checked: true },
    { value: 'urgent', label: 'Urgent', checked: true },
    { value: 'exception', label: 'Exception', checked: true },
    { value: 'normal', label: 'Normal', checked: true },
    { value: 'infoOnly', label: 'Info', checked: true }
  ];

  // Optional columns configuration (loaded from shared service)
  optionalColumns: DisplayColumn[] = [];

  // Get optional columns excluding alert-specific columns that are explicitly defined
  get filteredOptionalColumns(): DisplayColumn[] {
    return this.optionalColumns.filter(col => 
      col.value !== 'acknowledgedBy' && 
      col.value !== 'acknowledgedAt' &&
      col.value !== 'station' // station is a base column in this report
    );
  }

  constructor(
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    private refDataService: ReferenceDataService,
    private displayColumnsService: DisplayColumnsService,
    private alertService: AlertService,
    private tableSortService: TableSortService
  ) {}

  ngOnInit(): void {
    // Load optional columns from shared service
    this.optionalColumns = this.displayColumnsService.getAlertColumns(['station']);
    this.initForm();
    this.loadReferenceData();
  }

  private loadReferenceData(): void {
    this.alertTypes$ = this.refDataService.getMenuData('station-alerts', 'alertTypes');
    this.regions$ = this.refDataService.getMenuData('station-alerts', 'regions');
    
    // Initialize sorted observables
    this.sortedAlertTypes$ = combineLatest([
      this.alertTypes$,
      this.alertTypeSearchTextSubject
    ]).pipe(
      map(([types, searchText]) => {
        let filteredTypes = types;

        if (searchText && searchText.trim()) {
          const search = searchText.toLowerCase().trim();
          filteredTypes = types.filter(type =>
            type.label.toLowerCase().includes(search) ||
            type.value.toLowerCase().includes(search)
          );
        }

        const selectedValues = this.searchForm?.value.alertTypes || [];
        if (selectedValues.length === 0) {
          return filteredTypes;
        }

        const selected = filteredTypes.filter(type => selectedValues.includes(type.value));
        const unselected = filteredTypes.filter(type => !selectedValues.includes(type.value));
        return [...selected, ...unselected];
      }),
      shareReplay(1)
    );
    
    this.sortedRegions$ = combineLatest([
      this.regions$,
      this.regionSearchTextSubject
    ]).pipe(
      map(([regions, searchText]) => {
        let filteredRegions = regions;

        if (searchText && searchText.trim()) {
          const search = searchText.toLowerCase().trim();
          filteredRegions = regions.filter(region =>
            region.label.toLowerCase().includes(search) ||
            region.value.toLowerCase().includes(search)
          );
        }

        const selectedValues = this.searchForm?.value.regions || [];
        if (selectedValues.length === 0) {
          return filteredRegions;
        }

        const selected = filteredRegions.filter(region => selectedValues.includes(region.value));
        const unselected = filteredRegions.filter(region => !selectedValues.includes(region.value));
        return [...selected, ...unselected];
      }),
      shareReplay(1)
    );
  }

  ngAfterViewInit(): void {
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupSort(): void {
    if (this.sortSubscriptionInitialized) {
      return;
    }

    this.sortSubscriptionInitialized = true;
    const tableId = 'station-alerts-table';
    
    const savedSort = this.tableSortService.getCurrentSortState(tableId);
    if (savedSort && this.sort) {
      this.sort.active = savedSort.active;
      this.sort.direction = savedSort.direction;
    }

    if (this.sort) {
      this.sort.sortChange
        .pipe(takeUntil(this.destroy$))
        .subscribe(() => {
          const formValue = this.searchForm.value;
          
          this.tableSortService.setSortState(tableId, {
            active: this.sort.active,
            direction: this.sort.direction
          });

          this.savedScrollPosition = window.scrollY || document.documentElement.scrollTop;
          this.sortSubscriptionInitialized = false;
          this.loading = true;
          this.alertService.getAlerts({
            stationCode: formValue.station,
            category: 'operational',
            pageSize: 100,
            sortBy: this.sort.active,
            sortOrder: this.sort.direction as 'asc' | 'desc'
          }).subscribe({
            next: (response) => {
              this.dataSource.data = response.alerts.map(alert => ({
                alertType: alert.type,
                alertTimestamp: (alert as any).createdAt || alert.timestamp,
                station: alert.stationCode || formValue.station,
                priority: alert.severity,
                alertMessage: alert.message,
                acknowledgedBy: alert.acknowledgedBy,
                acknowledgedAt: alert.acknowledgedAt,
                status: alert.status
              }));
              
              if (this.paginator) {
                this.dataSource.paginator = this.paginator;
                this.paginator.firstPage();
              }
              this.loading = false;
              
              // Re-initialize sort after table recreates
              setTimeout(() => {
                this.setupSort();
                window.scrollTo(0, this.savedScrollPosition);
              });
            },
            error: (error) => {
              console.error('Error loading station alerts:', error);
              this.loading = false;
              this.snackBar.open('Error loading alerts from server', 'Close', { duration: 3000 });
            }
          });
        });
    }
  }

  /**
   * Handle sort change - reload data from server with new sort order
   */
  onSortChange(sort: Sort): void {
    // Save sort state
    this.tableSortService.setSortState(this.TABLE_ID, {
      active: sort.active,
      direction: sort.direction
    });
    
    // Reset to first page when sorting changes
    if (this.paginator) {
      this.paginator.pageIndex = 0;
    }
    
    // Reload data with new sort order
    if (this.resultsSubmitted) {
      this.loadData();
    }
  }

  initForm(): void {
    const today = new Date();
    const displayOptions = this.displayColumnsService.getAlertDisplayOptions();
    
    this.searchForm = this.fb.group({
      stationIdentifier: ['', Validators.required],
      stationType: ['iata'], // iata, icao, or region
      regions: [[]],
      alertTypes: [[]],
      priorities: [[]],
      fromDate: [today, Validators.required],
      fromTime: ['00:00', Validators.required],
      toDate: [today, Validators.required],
      toTime: ['23:59', Validators.required],
      alertLimit: [displayOptions.messageLimit],
      stationDesignation: [displayOptions.stationDesignation],
      aircraftDesignation: [displayOptions.aircraftDesignation]
    });
  }

  onSubmit(): void {
    if (this.searchForm.valid) {
      this.loading = true;
      this.resultsSubmitted = true;
      
      // Collapse the search criteria section
      this.searchCriteriaCollapsed = true;
      
      // Collapse the Display Options section
      this.displayOptionsExpanded = false;
      this.displayOptionsCollapsed = true;
      
      // Update displayed columns based on optional column selections
      this.updateDisplayedColumns();
      
      // Load data
      this.loadData();
    } else {
      this.snackBar.open('Please fill in all required fields', 'Close', { duration: 3000 });
    }
  }

  /**
   * Load data from backend with current filters and sort order
   */
  private loadData(): void {
    this.loading = true;
    
    // Get current sort parameters
    const sortParams = this.tableSortService.toQueryParams(
      this.tableSortService.getCurrentSortState(this.TABLE_ID)
    );
    
    // Load data from backend API
    const formValue = this.searchForm.value;
    
    this.alertService.getAlerts({
      stationCode: formValue.stationCode,
      category: 'operational',
      pageSize: 100,
      ...sortParams // Add sort parameters
    }).subscribe({
      next: (response) => {
        // Map backend Alert data to component StationAlert format
        this.dataSource.data = response.alerts.map(alert => ({
          alertType: alert.type,
          alertTimestamp: (alert as any).createdAt || alert.timestamp,
          station: alert.stationCode || formValue.stationCode,
          priority: alert.severity,
          alertMessage: alert.message,
          acknowledgedBy: alert.acknowledgedBy,
          acknowledgedAt: alert.acknowledgedAt,
          status: alert.status
        }));
        
        if (this.paginator) {
          this.dataSource.paginator = this.paginator;
          this.paginator.firstPage();
        }
        this.loading = false;
        this.snackBar.open(`Found ${response.total} alert(s)`, 'Close', { duration: 3000 });
        
        setTimeout(() => {
          this.setupSort();
        });
      },
      error: (error) => {
        console.error('Error loading station alerts:', error);
        this.loading = false;
        this.snackBar.open('Error loading alerts from server', 'Close', { duration: 3000 });
      }
    });
  }

  onReset(): void {
    const today = new Date();
    this.searchForm.reset({
      stationType: 'iata',
      fromDate: today,
      fromTime: '00:00',
      toDate: today,
      toTime: '23:59'
    });
    this.resultsSubmitted = false;
    this.dataSource.data = [];
  }

  onStationCodeInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value.toUpperCase();
    this.searchForm.patchValue({ stationIdentifier: value }, { emitEvent: false });
  }

  onPriorityToggle(priority: any): void {
    // Priority is already toggled by the component
  }

  onColumnToggle(column: DisplayColumn): void {
    column.checked = !column.checked;
    if (this.resultsSubmitted) {
      this.updateDisplayedColumns();
    }
  }

  selectAllColumns(): void {
    this.optionalColumns = this.displayColumnsService.toggleAllColumns(this.optionalColumns, true);
    if (this.resultsSubmitted) {
      this.updateDisplayedColumns();
    }
  }

  deselectAllColumns(): void {
    this.optionalColumns = this.displayColumnsService.toggleAllColumns(this.optionalColumns, false);
    if (this.resultsSubmitted) {
      this.updateDisplayedColumns();
    }
  }

  updateDisplayedColumns(): void {
    const baseColumns = ['alertTimestamp', 'alertType', 'station', 'priority', 'alertMessage', 'status'];
    const checkedColumns = this.optionalColumns
      .filter(col => col.checked)
      .map(col => col.value);
    this.displayedColumns = [...baseColumns, ...checkedColumns];
  }

  exportData(format: string): void {
    this.snackBar.open(`Exporting data as ${format.toUpperCase()}...`, 'Close', { duration: 2000 });
  }

}
