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
interface FlightAlert {
  alertType: string;
  alertTimestamp: string;
  flightNumber: string;
  flightDate: string;
  flightLeg: string;
  aircraftNumber?: string;
  aircraftRegistration?: string;
  station?: string;
  organization?: string;
  priority: string;
  alertMessage: string;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  status: string;
}

@Component({
  selector: 'app-flight-alerts',
  templateUrl: './flight-alerts.component.html',
  styleUrls: ['./flight-alerts.component.scss']
})
export class FlightAlertsComponent implements OnInit, AfterViewInit, OnDestroy {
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
  dataSource = new MatTableDataSource<FlightAlert>([]);
  displayedColumns: string[] = ['alertTimestamp', 'alertType', 'flightNumber', 'priority', 'alertMessage', 'status'];
  displayOptionsExpanded = true;
  displayOptionsCollapsed = false;
  private destroy$ = new Subject<void>();
  private sortSubscriptionInitialized = false;
  private savedScrollPosition = 0;
  
  private alertTypeSearchTextSubject = new BehaviorSubject<string>('');
  alertTypes$!: Observable<ReferenceDataItem[]>;
  sortedAlertTypes$!: Observable<ReferenceDataItem[]>;
  organizations$!: Observable<ReferenceDataItem[]>;
  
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

  // Include options
  includeOptions = [
    { value: 'acarsMessages', label: 'ACARS', checked: false },
    { value: 'flightMessages', label: 'Flight', checked: false }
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
    this.optionalColumns = this.displayColumnsService.getAlertColumns(['aircraftRegistration', 'flightDate', 'flightLeg']);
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
    const tableId = 'flight-alerts-table';
    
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
            flightNumber: formValue.flightNumber,
            category: 'operational',
            pageSize: 100,
            sortBy: this.sort.active,
            sortOrder: this.sort.direction as 'asc' | 'desc'
          }).subscribe({
            next: (response) => {
              this.dataSource.data = response.alerts.map(alert => ({
                alertType: alert.type,
                alertTimestamp: (alert as any).createdAt || alert.timestamp,
                flightNumber: alert.flightNumber || formValue.flightNumber,
                flightDate: alert.metadata?.['flightDate'] || formValue.flightDate?.toISOString().split('T')[0],
                flightLeg: alert.metadata?.['flightLeg'] || formValue.flightLeg || '01',
                aircraftNumber: alert.aircraftId,
                aircraftRegistration: alert.metadata?.['aircraftRegistration'],
                station: alert.stationCode,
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
              this.loading = false;
              
              // Re-initialize sort after table recreates
              setTimeout(() => {
                this.setupSort();
                window.scrollTo(0, this.savedScrollPosition);
              });
            },
            error: (error) => {
              console.error('Error loading flight alerts:', error);
              this.loading = false;
              this.snackBar.open('Error loading alerts from server', 'Close', { duration: 3000 });
            }
          });
        });
    }
  }

  private loadReferenceData(): void {
    this.alertTypes$ = this.refDataService.getMenuData('flight-alerts', 'alertTypes');
    this.organizations$ = this.refDataService.getMenuData('flight-alerts', 'organizationTypes');
    
    // Initialize sorted observable with shareReplay to prevent infinite loops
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
      flightNumber: ['', Validators.required],
      flightDate: [today, Validators.required],
      flightLeg: [''],
      alertTypes: [[]],
      organization: [''],
      priorities: [[]],
      includeAcarsMessages: [false],
      includeFlightMessages: [false],
      alertLimit: [displayOptions.messageLimit],
      stationDesignation: [displayOptions.stationDesignation],
      aircraftDesignation: [displayOptions.aircraftDesignation]
    });
  }

  onFlightNumberBlur(): void {
    const flightNumberControl = this.searchForm.get('flightNumber');
    if (flightNumberControl && flightNumberControl.value) {
      const value = flightNumberControl.value.toString().padStart(4, '0');
      flightNumberControl.setValue(value, { emitEvent: false });
    }
  }

  onFlightLegBlur(): void {
    const flightLegControl = this.searchForm.get('flightLeg');
    if (flightLegControl && flightLegControl.value) {
      const value = flightLegControl.value.toString().padStart(2, '0');
      flightLegControl.setValue(value, { emitEvent: false });
    }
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
        flightNumber: formValue.flightNumber,
        category: 'operational',
        pageSize: 100
      }).subscribe({
        next: (response) => {
          // Map backend Alert data to component FlightAlert format
          this.dataSource.data = response.alerts.map(alert => ({
            alertType: alert.type,
            alertTimestamp: (alert as any).createdAt || alert.timestamp,
            flightNumber: alert.flightNumber || formValue.flightNumber,
            flightDate: alert.metadata?.['flightDate'] || formValue.flightDate?.toISOString().split('T')[0],
            flightLeg: alert.metadata?.['flightLeg'] || formValue.flightLeg || '01',
            aircraftNumber: alert.aircraftId,
            aircraftRegistration: alert.metadata?.['aircraftRegistration'],
            station: alert.stationCode,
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
          this.loading = false;
          this.snackBar.open(`Found ${response.total} alert(s)`, 'Close', { duration: 3000 });
          
          setTimeout(() => {
            this.setupSort();
          });
        },
        error: (error) => {
          console.error('Error loading flight alerts:', error);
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
    const displayOptions = this.displayColumnsService.getAlertDisplayOptions();
    
    this.searchForm.patchValue({
      flightNumber: '',
      flightDate: today,
      flightLeg: '',
      alertTypes: [],
      organization: '',
      priorities: [],
      includeAcarsMessages: false,
      includeFlightMessages: false,
      alertLimit: displayOptions.messageLimit,
      stationDesignation: displayOptions.stationDesignation,
      aircraftDesignation: displayOptions.aircraftDesignation
    });
    
    this.resultsSubmitted = false;
    this.dataSource.data = [];
    this.alertTypeSearchText = '';
    
    // Reset priorities
    this.priorities.forEach(p => p.checked = true);
    
    // Reset include options
    this.includeOptions.forEach(opt => opt.checked = false);
  }

  updateDisplayedColumns(): void {
    // Start with base columns
    this.displayedColumns = ['alertTimestamp', 'alertType', 'flightNumber', 'priority'];
    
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

  onIncludeToggle(option: any): void {
    option.checked = !option.checked;
    // Update form control values
    if (option.value === 'acarsMessages') {
      this.searchForm.patchValue({ includeAcarsMessages: option.checked });
    } else if (option.value === 'flightMessages') {
      this.searchForm.patchValue({ includeFlightMessages: option.checked });
    }
  }

  exportData(format: string): void {
    this.snackBar.open(`Export as ${format.toUpperCase()} - Implementation pending`, 'Close', { duration: 3000 });
  }
}
