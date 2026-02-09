import { Component, OnInit, ViewChild, AfterViewInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { Observable, BehaviorSubject, combineLatest, of, Subject } from 'rxjs';
import { map, takeUntil, shareReplay } from 'rxjs/operators';
import { ReferenceDataService } from '../../../../core/services/reference-data.service';
import { ReferenceDataItem } from '../../../../core/models/reference-data.models';
import { DisplayColumnsService, DisplayColumn, DisplayOptions } from '../../../../core/services/display-columns.service';
import { AcarsService } from '../../../../core/services/acars.service';
import { TableSortService } from '../../../../core/services/table-sort.service';
import { BreadcrumbItem } from '../../../../shared/components/breadcrumb/breadcrumb.component';

// Custom validator for array fields
function arrayNotEmpty(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    return Array.isArray(value) && value.length > 0 ? null : { required: true };
  };
}

interface AcarsMessage {
  messageType: string;
  timestamp: string;
  messageContent: string;
  flightNumber?: string;
  aircraftId?: string;
  messageClass?: string;
  openIndicator?: string;
  closedDateTime?: string;
  statusCode?: string;
  flightDate?: string;
  flightLeg?: string;
  launchStage?: string;
  aircraftTailNumber?: string;
  aircraftRegistration?: string;
  aircraftFleetSeries?: string;
  equipmentType?: string;
  stationIATA?: string;
  stationICAO?: string;
  originStationIATA?: string;
  originStationICAO?: string;
  destinationStationIATA?: string;
  destinationStationICAO?: string;
  gate?: string;
  departureGate?: string;
  arrivalGate?: string;
  departureRampZone?: string;
  arrivalRampZone?: string;
  comments?: string;
}

@Component({
  selector: 'app-acars-messages',
  templateUrl: './acars-messages.component.html',
  styleUrls: ['./acars-messages.component.scss']
})
export class AcarsMessagesComponent implements OnInit, AfterViewInit, OnDestroy {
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
  dataSource = new MatTableDataSource<AcarsMessage>([]);
  displayedColumns: string[] = ['timestamp', 'messageType', 'flightNumber', 'aircraftId', 'messageContent'];
  displayOptionsExpanded = true;
  displayOptionsCollapsed = false;
  private destroy$ = new Subject<void>();
  private sortSubscriptionInitialized = false;
  private savedScrollPosition = 0;
  private messageTypeSearchTextSubject = new BehaviorSubject<string>('');
  messageTypes$!: Observable<ReferenceDataItem[]>;
  sortedMessageTypes$!: Observable<ReferenceDataItem[]>;
  
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort, { static: false }) sort!: MatSort;

  get messageTypeSearchText(): string {
    return this.messageTypeSearchTextSubject.value;
  }

  set messageTypeSearchText(value: string) {
    this.messageTypeSearchTextSubject.next(value);
  }

  // Optional columns configuration (loaded from shared service)
  optionalColumns: DisplayColumn[] = [];

  constructor(
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    private refDataService: ReferenceDataService,
    private displayColumnsService: DisplayColumnsService,
    private acarsService: AcarsService,
    private tableSortService: TableSortService
  ) {}

  ngOnInit(): void {
    // Load optional columns from shared service
    this.optionalColumns = this.displayColumnsService.getStandardColumns(['flightNumber', 'aircraftRegistration']);
    this.initForm();
    this.loadMessageTypes();
  }

  private loadMessageTypes(): void {
    this.messageTypes$ = this.refDataService.getMenuData('acars-messages', 'messageTypes');
    
    // Initialize sortedMessageTypes$ once
    this.sortedMessageTypes$ = combineLatest([
      this.messageTypes$,
      this.messageTypeSearchTextSubject.asObservable()
    ]).pipe(
      map(([messageTypes, searchText]) => {
        const selectedValues = this.searchForm?.get('messageTypes')?.value || [];
        
        // Filter by search text
        let filteredTypes = messageTypes;
        if (searchText.trim()) {
          const searchLower = searchText.toLowerCase();
          filteredTypes = messageTypes.filter(type =>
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

    if (!this.sort) {
      // Sort not yet available, will try again after data loads
      return;
    }

    this.sortSubscriptionInitialized = true;
    const tableId = 'acars-messages-table';
    
    const savedSort = this.tableSortService.getCurrentSortState(tableId);
    if (savedSort) {
      this.sort.active = savedSort.active;
      this.sort.direction = savedSort.direction;
    }

    this.sort.sortChange
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
          const formValue = this.searchForm.value;
          const messageTypes = formValue.messageTypes || [];
          
          // Build date range from form values
          const startDate = formValue.fromDate ? new Date(formValue.fromDate) : undefined;
          const endDate = formValue.toDate ? new Date(formValue.toDate) : undefined;
          
          if (startDate && formValue.fromTime) {
            const [hours, minutes] = formValue.fromTime.split(':');
            startDate.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
          }
          
          if (endDate && formValue.toTime) {
            const [hours, minutes] = formValue.toTime.split(':');
            endDate.setHours(parseInt(hours, 10), parseInt(minutes, 10), 59, 999);
          }
          
          this.tableSortService.setSortState(tableId, {
            active: this.sort.active,
            direction: this.sort.direction
          });

          // Save scroll position before loading
          this.savedScrollPosition = window.scrollY || document.documentElement.scrollTop;
          
          this.sortSubscriptionInitialized = false; // Reset so setupSort can reinitialize after table recreates
          this.loading = true;
          this.acarsService.getMessages({
            messageType: messageTypes.length > 0 ? messageTypes[0] : undefined,
            startDate: startDate?.toISOString(),
            endDate: endDate?.toISOString(),
            pageSize: 100,
            sortBy: this.sort.active,
            sortOrder: this.sort.direction as 'asc' | 'desc'
          }).subscribe({
            next: (response) => {
              this.dataSource.data = response.messages.map(msg => ({
                messageType: msg.messageType,
                timestamp: msg.timestamp,
                messageContent: msg.content,
                flightNumber: msg.flightNumber,
                aircraftId: (msg as any).aircraftReg || msg.aircraftId,
                messageClass: msg.metadata?.['messageClass'],
                openIndicator: msg.metadata?.['openIndicator'],
                closedDateTime: msg.metadata?.['closedDateTime'],
                statusCode: msg.metadata?.['statusCode'],
                flightDate: msg.metadata?.['flightDate'],
                flightLeg: msg.metadata?.['flightLeg'],
                launchStage: msg.metadata?.['launchStage'],
                aircraftTailNumber: msg.metadata?.['aircraftTailNumber'],
                aircraftRegistration: (msg as any).aircraftReg || msg.aircraftId,
                aircraftFleetSeries: msg.metadata?.['aircraftFleetSeries'],
                equipmentType: msg.metadata?.['equipmentType'],
                stationIATA: (msg as any).station || msg.stationCode,
                stationICAO: msg.metadata?.['stationICAO'],
                originStationIATA: msg.metadata?.['originStationIATA'] || msg.metadata?.['departureStation'],
                originStationICAO: msg.metadata?.['originStationICAO'],
                destinationStationIATA: msg.metadata?.['destinationStationIATA'] || msg.metadata?.['arrivalStation'],
                destinationStationICAO: msg.metadata?.['destinationStationICAO'],
                gate: msg.metadata?.['gate'],
                departureGate: msg.metadata?.['departureGate'],
                arrivalGate: msg.metadata?.['arrivalGate'],
                departureRampZone: msg.metadata?.['departureRampZone'],
                arrivalRampZone: msg.metadata?.['arrivalRampZone'],
                comments: msg.metadata?.['comments']
              }));
              
              if (this.paginator) {
                this.dataSource.paginator = this.paginator;
                this.paginator.firstPage();
              }
              this.loading = false;
              
              // Re-initialize sort after table recreates
              setTimeout(() => {
                this.setupSort();
                // Restore scroll position
                window.scrollTo(0, this.savedScrollPosition);
              });
            },
            error: (error) => {
              console.error('Error loading ACARS messages:', error);
              this.loading = false;
              this.snackBar.open('Error loading ACARS messages from server', 'Close', { duration: 3000 });
            }
          });
      });
  }

  initForm(): void {
    // Use March 1, 2024 as default date to match mock ACARS data
    const defaultDate = new Date('2024-03-01');
    const displayOptions = this.displayColumnsService.getDefaultDisplayOptions();
    
    this.searchForm = this.fb.group({
      messageTypes: [[], arrayNotEmpty()],
      fromDate: [defaultDate, Validators.required],
      fromTime: ['00:00', Validators.required],
      toDate: [defaultDate, Validators.required],
      toTime: ['23:59', Validators.required],
      messageLimit: [displayOptions.messageLimit],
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
      const messageTypes = formValue.messageTypes || [];
      
      // Build date range from form values
      const startDate = formValue.fromDate ? new Date(formValue.fromDate) : undefined;
      const endDate = formValue.toDate ? new Date(formValue.toDate) : undefined;
      
      if (startDate && formValue.fromTime) {
        const [hours, minutes] = formValue.fromTime.split(':');
        startDate.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
      }
      
      if (endDate && formValue.toTime) {
        const [hours, minutes] = formValue.toTime.split(':');
        endDate.setHours(parseInt(hours, 10), parseInt(minutes, 10), 59, 999);
      }
      
      this.acarsService.getMessages({
        messageType: messageTypes.length > 0 ? messageTypes[0] : undefined,
        startDate: startDate?.toISOString(),
        endDate: endDate?.toISOString(),
        pageSize: 100
      }).subscribe({
        next: (response) => {
          // Map backend AcarsMessage data to component format
          this.dataSource.data = response.messages.map(msg => ({
            messageType: msg.messageType,
            timestamp: msg.timestamp,
            messageContent: msg.content,
            flightNumber: msg.flightNumber,
            aircraftId: (msg as any).aircraftReg || msg.aircraftId,
            messageClass: msg.metadata?.['messageClass'],
            openIndicator: msg.metadata?.['openIndicator'],
            closedDateTime: msg.metadata?.['closedDateTime'],
            statusCode: msg.metadata?.['statusCode'],
            flightDate: msg.metadata?.['flightDate'],
            flightLeg: msg.metadata?.['flightLeg'],
            launchStage: msg.metadata?.['launchStage'],
            aircraftTailNumber: msg.metadata?.['aircraftTailNumber'],
            aircraftRegistration: (msg as any).aircraftReg || msg.aircraftId,
            aircraftFleetSeries: msg.metadata?.['aircraftFleetSeries'],
            equipmentType: msg.metadata?.['equipmentType'],
            stationIATA: (msg as any).station || msg.stationCode,
            stationICAO: msg.metadata?.['stationICAO'],
            originStationIATA: msg.metadata?.['originStationIATA'] || msg.metadata?.['departureStation'],
            originStationICAO: msg.metadata?.['originStationICAO'],
            destinationStationIATA: msg.metadata?.['destinationStationIATA'] || msg.metadata?.['arrivalStation'],
            destinationStationICAO: msg.metadata?.['destinationStationICAO'],
            gate: msg.metadata?.['gate'],
            departureGate: msg.metadata?.['departureGate'],
            arrivalGate: msg.metadata?.['arrivalGate'],
            departureRampZone: msg.metadata?.['departureRampZone'],
            arrivalRampZone: msg.metadata?.['arrivalRampZone'],
            comments: msg.metadata?.['comments']
          }));
          
          if (this.paginator) {
            this.dataSource.paginator = this.paginator;
            this.paginator.firstPage();
          }
          this.loading = false;
          this.snackBar.open(`Found ${response.total} ACARS message(s)`, 'Close', { duration: 3000 });
          
          setTimeout(() => {
            this.setupSort();
          });
        },
        error: (error) => {
          console.error('Error loading ACARS messages:', error);
          this.loading = false;
          this.snackBar.open('Error loading ACARS messages from server', 'Close', { duration: 3000 });
        }
      });
    } else {
      this.snackBar.open('Please fill in all required fields', 'Close', { duration: 3000 });
    }
  }

  onReset(): void {
    // Use March 1, 2024 as default date to match mock ACARS data
    const defaultDate = new Date('2024-03-01');
    
    this.searchForm.reset({
      fromDate: defaultDate,
      fromTime: '00:00',
      toDate: defaultDate,
      toTime: '23:59',
      stationDesignation: 'ICAO',
      aircraftDesignation: 'registration'
    });
    this.resultsSubmitted = false;
    this.dataSource.data = [];
  }

  updateDisplayedColumns(): void {
    // Start with base columns
    this.displayedColumns = ['timestamp', 'messageType'];
    
    // Add optional columns that are checked
    this.optionalColumns.forEach(col => {
      if (col.checked) {
        this.displayedColumns.push(col.value);
      }
    });
    
    // Always add message content at the end
    this.displayedColumns.push('messageContent');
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

  exportData(format: string): void {
    this.snackBar.open(`Export as ${format.toUpperCase()} - Implementation pending`, 'Close', { duration: 3000 });
  }
}
