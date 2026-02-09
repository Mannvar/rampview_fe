import { Component, OnInit, ViewChild, AfterViewInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { Observable, BehaviorSubject, combineLatest, of, Subject } from 'rxjs';
import { map, takeUntil, shareReplay } from 'rxjs/operators';
import { ReferenceDataService } from '../../../../core/services/reference-data.service';
import { ReferenceDataItem } from '../../../../core/models/reference-data.models';
import { DisplayColumnsService, DisplayColumn, DisplayOptions } from '../../../../core/services/display-columns.service';
import { AlertService } from '../../../../core/services/alert.service';
import { TableSortService } from '../../../../core/services/table-sort.service';

import { BreadcrumbItem } from '../../../../shared/components/breadcrumb/breadcrumb.component';
interface AircraftAlert {
  alertType: string;
  alertTimestamp: string;
  aircraftNumber: string;
  aircraftRegistration: string;
  station?: string;
  flightNumber?: string;
  organization?: string;
  priority: string;
  alertMessage: string;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  status: string;
}

@Component({
  selector: 'app-aircraft-alerts',
  templateUrl: './aircraft-alerts.component.html',
  styleUrls: ['./aircraft-alerts.component.scss']
})
export class AircraftAlertsComponent implements OnInit, AfterViewInit, OnDestroy {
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
  resultsSubmitted = false;
  searchCriteriaCollapsed = false;
  dataSource = new MatTableDataSource<AircraftAlert>([]);
  displayedColumns: string[] = ['alertTimestamp', 'alertType', 'aircraftNumber', 'priority', 'alertMessage', 'status'];
  displayOptionsExpanded = true;
  displayOptionsCollapsed = false;
  private destroy$ = new Subject<void>();
  private sortSubscriptionInitialized = false;
  private savedScrollPosition = 0;
  
  private alertTypeSearchTextSubject = new BehaviorSubject<string>('');
  alertTypes$!: Observable<ReferenceDataItem[]>;
  organizations$!: Observable<ReferenceDataItem[]>;
  sortedAlertTypes$!: Observable<ReferenceDataItem[]>;
  
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort, { static: false }) sort!: MatSort;

  get alertTypeSearchText(): string {
    return this.alertTypeSearchTextSubject.value;
  }

  set alertTypeSearchText(value: string) {
    this.alertTypeSearchTextSubject.next(value);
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
    this.optionalColumns = this.displayColumnsService.getAlertColumns(['aircraftRegistration']);
    this.initForm();
    this.loadReferenceData();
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
    const tableId = 'aircraft-alerts-table';
    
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
            aircraftId: formValue.aircraftIdentifier,
            category: 'operational',
            pageSize: 100,
            sortBy: this.sort.active,
            sortOrder: this.sort.direction as 'asc' | 'desc'
          }).subscribe({
            next: (response) => {
              this.dataSource.data = response.alerts.map(alert => ({
                alertType: alert.type,
                alertTimestamp: (alert as any).createdAt || alert.timestamp,
                aircraftNumber: alert.aircraftId || formValue.aircraftIdentifier,
                aircraftRegistration: alert.metadata?.['aircraftRegistration'],
                station: alert.stationCode,
                flightNumber: alert.flightNumber,
                organization: alert.metadata?.['organization'],
                priority: alert.severity,
                alertMessage: alert.message,
                acknowledgedBy: alert.acknowledgedBy,
                acknowledgedAt: alert.acknowledgedAt,
                status: alert.status
              }));
              if (this.paginator) {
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
              this.loading = false;
              this.snackBar.open('Error sorting alerts', 'Close', { duration: 3000 });
            }
          });
        });
    }
  }

  private loadReferenceData(): void {
    this.alertTypes$ = this.refDataService.getMenuData('aircraft-alerts', 'alertTypes');
    this.organizations$ = this.refDataService.getMenuData('aircraft-alerts', 'organizationTypes');
    
    // Initialize sorted observables
    this.sortedAlertTypes$ = combineLatest([
      this.alertTypes$,
      this.alertTypeSearchTextSubject.asObservable()
    ]).pipe(
      map(([alertTypes, searchText]) => {
        const selectedValues = this.searchForm?.get('alertTypes')?.value || [];
        
        // Filter by search text
        let filteredTypes = alertTypes;
        if (searchText.trim()) {
          const searchLower = searchText.toLowerCase();
          filteredTypes = alertTypes.filter(type =>
            type.value.toLowerCase().includes(searchLower) ||
            type.label.toLowerCase().includes(searchLower)
          );
        }
        
        // Sort: selected items first, then alphabetically
        if (selectedValues.length === 0) {
          return filteredTypes;
        }
        
        const selected = filteredTypes.filter(type => selectedValues.includes(type.value));
        const unselected = filteredTypes.filter(type => !selectedValues.includes(type.value));
        
        return [...selected, ...unselected];
      }),
      shareReplay(1)
    );
  }

  initForm(): void {
    const today = new Date();
    const displayOptions = this.displayColumnsService.getAlertDisplayOptions();
    
    this.searchForm = this.fb.group({
      aircraftIdentifier: ['', Validators.required],
      alertTypes: [[]],
      organization: [''],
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
      
      // Load data from backend API
      const formValue = this.searchForm.value;
      
      this.alertService.getAlerts({
        aircraftId: formValue.aircraftIdentifier,
        category: 'operational',
        pageSize: 100
      }).subscribe({
        next: (response) => {
          // Map backend Alert data to component AircraftAlert format
          this.dataSource.data = response.alerts.map(alert => ({
            alertType: alert.type,
            alertTimestamp: (alert as any).createdAt || alert.timestamp,
            aircraftNumber: alert.aircraftId || formValue.aircraftIdentifier,
            aircraftRegistration: alert.metadata?.['aircraftRegistration'],
            station: alert.stationCode,
            flightNumber: alert.flightNumber,
            organization: alert.metadata?.['organization'],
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
          
          setTimeout(() => {
            this.setupSort();
          }, 0);
          
          this.loading = false;
          this.snackBar.open(`Found ${response.total} alert(s)`, 'Close', { duration: 3000 });
        },
        error: (error) => {
          console.error('Error loading aircraft alerts:', error);
          this.loading = false;
          this.snackBar.open('Error loading alerts from server', 'Close', { duration: 3000 });
        }
      });
    } else {
      this.snackBar.open('Please fill in all required fields', 'Close', { duration: 3000 });
    }
  }

  onReset(): void {
    const today = new Date();
    this.searchForm.reset({
      fromDate: today,
      fromTime: '00:00',
      toDate: today,
      toTime: '23:59'
    });
    this.resultsSubmitted = false;
    this.dataSource.data = [];
    this.alertTypeSearchText = '';
  }

  updateDisplayedColumns(): void {
    // Start with base columns
    this.displayedColumns = ['alertTimestamp', 'alertType', 'aircraftNumber', 'priority'];
    
    // Add optional columns that are checked
    this.optionalColumns.forEach(col => {
      if (col.checked) {
        this.displayedColumns.push(col.value);
      }
    });
    
    // Always add alert message and status at the end
    this.displayedColumns.push('alertMessage', 'status');
  }

  onColumnToggle(column: any): void {
    column.checked = !column.checked;
  }

  selectAllColumns(): void {
    this.optionalColumns = this.displayColumnsService.toggleAllColumns(this.optionalColumns, true);
  }

  deselectAllColumns(): void {
    this.optionalColumns = this.displayColumnsService.toggleAllColumns(this.optionalColumns, false);
  }

  onPriorityToggle(priority: any): void {
    // Priority is already toggled by the component
  }

  selectAllPriorities(): void {
    this.priorities.forEach(p => p.checked = true);
  }

  deselectAllPriorities(): void {
    this.priorities.forEach(p => p.checked = false);
  }

  exportData(format: string): void {
    this.snackBar.open(`Export as ${format.toUpperCase()} - Implementation pending`, 'Close', { duration: 3000 });
  }
}
