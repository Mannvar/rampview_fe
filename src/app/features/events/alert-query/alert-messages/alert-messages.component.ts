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
interface AlertMessage {
  alertType: string;
  alertTimestamp: string;
  organization?: string;
  priority: string;
  alertMessage: string;
  originStation?: string;
  destinationStation?: string;
  aircraftNumber?: string;
  flightNumber?: string;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  status: string;
}

@Component({
  selector: 'app-alert-messages',
  templateUrl: './alert-messages.component.html',
  styleUrls: ['./alert-messages.component.scss']
})
export class AlertMessagesComponent implements OnInit, AfterViewInit, OnDestroy {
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
  resultsSubmitted = false;  searchCriteriaCollapsed = false;  dataSource = new MatTableDataSource<AlertMessage>([]);
  displayedColumns: string[] = ['alertTimestamp', 'alertType', 'priority', 'alertMessage', 'status'];
  displayOptionsExpanded = true;
  displayOptionsCollapsed = false;
  private destroy$ = new Subject<void>();
  private sortSubscriptionInitialized = false;
  private savedScrollPosition = 0;
  
  private alertTypeSearchTextSubject = new BehaviorSubject<string>('');
  private originStationSearchTextSubject = new BehaviorSubject<string>('');
  private destinationStationSearchTextSubject = new BehaviorSubject<string>('');
  
  alertTypes$!: Observable<ReferenceDataItem[]>;
  sortedAlertTypes$!: Observable<ReferenceDataItem[]>;
  organizations$!: Observable<ReferenceDataItem[]>;
  stations$!: Observable<ReferenceDataItem[]>;
  sortedOriginStations$!: Observable<ReferenceDataItem[]>;
  sortedDestinationStations$!: Observable<ReferenceDataItem[]>;
  
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort, { static: false }) sort!: MatSort;

  get alertTypeSearchText(): string {
    return this.alertTypeSearchTextSubject.value;
  }

  set alertTypeSearchText(value: string) {
    this.alertTypeSearchTextSubject.next(value);
  }

  get originStationSearchText(): string {
    return this.originStationSearchTextSubject.value;
  }

  set originStationSearchText(value: string) {
    this.originStationSearchTextSubject.next(value);
  }

  get destinationStationSearchText(): string {
    return this.destinationStationSearchTextSubject.value;
  }

  set destinationStationSearchText(value: string) {
    this.destinationStationSearchTextSubject.next(value);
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
    this.optionalColumns = this.displayColumnsService.getAlertColumns([
      'organization', 'originStation', 'destinationStation', 
      'aircraftNumber', 'flightNumber', 'acknowledgedBy', 'acknowledgedAt'
    ]);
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
    const tableId = 'alert-messages-table';
    
    const savedSort = this.tableSortService.getCurrentSortState(tableId);
    if (savedSort && this.sort) {
      this.sort.active = savedSort.active;
      this.sort.direction = savedSort.direction;
    }

    if (this.sort) {
      this.sort.sortChange
        .pipe(takeUntil(this.destroy$))
        .subscribe(() => {
          this.tableSortService.setSortState(tableId, {
            active: this.sort.active,
            direction: this.sort.direction
          });

          this.savedScrollPosition = window.scrollY || document.documentElement.scrollTop;
          this.sortSubscriptionInitialized = false;
          this.loading = true;
          this.alertService.getAlerts({
            category: 'operational',
            pageSize: 100,
            sortBy: this.sort.active,
            sortOrder: this.sort.direction as 'asc' | 'desc'
          }).subscribe({
            next: (response) => {
              this.dataSource.data = response.alerts.map(alert => ({
                alertType: alert.type,
                alertTimestamp: (alert as any).createdAt || alert.timestamp,
                organization: alert.metadata?.['organization'],
                priority: alert.severity,
                alertMessage: alert.message,
                originStation: alert.stationCode,
                destinationStation: alert.metadata?.['destinationStation'],
                aircraftNumber: alert.aircraftId,
                flightNumber: alert.flightNumber,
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
              console.error('Error loading alerts:', error);
              this.loading = false;
              this.snackBar.open('Error loading alerts from server', 'Close', { duration: 3000 });
            }
          });
        });
    }
  }

  private loadReferenceData(): void {
    this.alertTypes$ = this.refDataService.getMenuData('alert-messages', 'alertTypes');
    this.organizations$ = this.refDataService.getMenuData('alert-messages', 'organizationTypes');
    this.stations$ = this.refDataService.getMenuData('alert-messages', 'stations');
    
    // Initialize sorted observables with shareReplay to prevent infinite loops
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
    
    this.sortedOriginStations$ = combineLatest([
      this.stations$,
      this.originStationSearchTextSubject.asObservable()
    ]).pipe(
      map(([stations, searchText]) => {
        const selectedValues = this.searchForm?.get('originStations')?.value || [];
        
        // Filter by search text
        let filteredStations = stations;
        if (searchText.trim()) {
          const searchLower = searchText.toLowerCase();
          filteredStations = stations.filter(station =>
            station.value.toLowerCase().includes(searchLower) ||
            station.label.toLowerCase().includes(searchLower)
          );
        }
        
        // Sort: selected items first, then alphabetically
        if (selectedValues.length === 0) {
          return filteredStations;
        }
        
        const selected = filteredStations.filter(station => selectedValues.includes(station.value));
        const unselected = filteredStations.filter(station => !selectedValues.includes(station.value));
        
        return [...selected, ...unselected];
      }),
      shareReplay(1)
    );
    
    this.sortedDestinationStations$ = combineLatest([
      this.stations$,
      this.destinationStationSearchTextSubject.asObservable()
    ]).pipe(
      map(([stations, searchText]) => {
        const selectedValues = this.searchForm?.get('destinationStations')?.value || [];
        
        // Filter by search text
        let filteredStations = stations;
        if (searchText.trim()) {
          const searchLower = searchText.toLowerCase();
          filteredStations = stations.filter(station =>
            station.value.toLowerCase().includes(searchLower) ||
            station.label.toLowerCase().includes(searchLower)
          );
        }
        
        // Sort: selected items first, then alphabetically
        if (selectedValues.length === 0) {
          return filteredStations;
        }
        
        const selected = filteredStations.filter(station => selectedValues.includes(station.value));
        const unselected = filteredStations.filter(station => !selectedValues.includes(station.value));
        
        return [...selected, ...unselected];
      }),
      shareReplay(1)
    );
  }

  initForm(): void {
    const today = new Date();
    const displayOptions = this.displayColumnsService.getAlertDisplayOptions();
    
    this.searchForm = this.fb.group({
      alertTypes: [[], Validators.required],
      reportType: ['summary', Validators.required],
      aircraftIdentifier: [''],
      organization: [''],
      originStations: [[]],
      destinationStations: [[]],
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
      const selectedPriorities = this.priorities.filter(p => p.checked).map(p => p.value);
      
      this.alertService.getAlerts({
        category: 'operational',
        status: formValue.reportType === 'summary' ? undefined : formValue.reportType,
        pageSize: 100
      }).subscribe({
        next: (response) => {
          // Map backend Alert data to component AlertMessage format
          this.dataSource.data = response.alerts.map(alert => ({
            alertType: alert.type,
            alertTimestamp: (alert as any).createdAt || alert.timestamp,
            organization: alert.metadata?.['organization'],
            priority: alert.severity,
            alertMessage: alert.message,
            originStation: alert.stationCode,
            destinationStation: alert.metadata?.['destinationStation'],
            aircraftNumber: alert.aircraftId,
            flightNumber: alert.flightNumber,
            acknowledgedBy: alert.acknowledgedBy,
            acknowledgedAt: alert.acknowledgedAt,
            status: alert.status
          }));
          
          if (this.paginator) {
            this.dataSource.paginator = this.paginator;
            this.paginator.firstPage();
          }
          this.loading = false;
          this.snackBar.open(`Found ${response.total} alert message(s)`, 'Close', { duration: 3000 });
          
          setTimeout(() => {
            this.setupSort();
          });
        },
        error: (error) => {
          console.error('Error loading alerts:', error);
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
    
    this.searchForm.reset({
      reportType: 'summary',
      fromDate: today,
      fromTime: '00:00',
      toDate: today,
      toTime: '23:59',
      alertLimit: displayOptions.messageLimit,
      stationDesignation: displayOptions.stationDesignation,
      aircraftDesignation: displayOptions.aircraftDesignation
    });
    this.resultsSubmitted = false;
    this.dataSource.data = [];
    this.alertTypeSearchText = '';
    this.originStationSearchText = '';
    this.destinationStationSearchText = '';
  }

  updateDisplayedColumns(): void {
    // Start with base columns
    this.displayedColumns = ['alertTimestamp', 'alertType', 'priority'];
    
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
