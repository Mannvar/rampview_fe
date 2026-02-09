import { Component, OnInit, ViewChild, AfterViewInit, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EventService } from '../../../../core/services/event.service';
import { FlightEventsCriteria, FlightEvent } from '../../../../core/models/event.models';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { TableSortService } from '../../../../core/services/table-sort.service';

import { BreadcrumbItem } from '../../../../shared/components/breadcrumb/breadcrumb.component';
@Component({
  selector: 'app-flight-events-advanced',
  templateUrl: './flight-events-advanced.component.html',
  styleUrls: ['./flight-events-advanced.component.scss']
})
export class FlightEventsAdvancedComponent implements OnInit, AfterViewInit {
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

  
  criteriaForm!: FormGroup;
  loading = false;
  dataSource = new MatTableDataSource<FlightEvent>([]);
  resultsSubmitted = false;
  searchCriteriaCollapsed = false;
  displayedColumns: string[] = ['flightDate', 'flightNumber', 'flightLeg', 'originStation', 'destinationStation', 'eventType', 'eventTimestamp', 'eventDescription', 'aircraftId', 'stationCode'];
  
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort, { static: false }) sort!: MatSort;
  
  private readonly TABLE_ID = 'flight-events-advanced-table';

  constructor(
    private formBuilder: FormBuilder,
    private reportService: EventService,
    private snackBar: MatSnackBar,
    private tableSortService: TableSortService
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  ngAfterViewInit(): void {
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
    }
    // Sort will be set up after first data load in setupSort()
  }
  
  /**
   * Setup sort subscription - called after data is loaded and table is rendered
   */
  private sortSubscriptionInitialized = false;
  
  private setupSort(): void {
    if (this.sortSubscriptionInitialized) {
      return; // Already initialized
    }
    
    if (this.sort) {
      const savedSort = this.tableSortService.restoreSortState(this.TABLE_ID);
      if (savedSort && savedSort.active && savedSort.direction) {
        this.sort.active = savedSort.active;
        this.sort.direction = savedSort.direction;
      }
      
      this.sort.sortChange.subscribe((sort: Sort) => {
        this.onSortChange(sort);
      });
      
      this.sortSubscriptionInitialized = true;
    }
  }
  
  /**
   * Handle sort change - reload data from server with new sort order
   */
  onSortChange(sort: Sort): void {
    this.tableSortService.setSortState(this.TABLE_ID, {
      active: sort.active,
      direction: sort.direction
    });
    
    if (this.paginator) {
      this.paginator.pageIndex = 0;
    }
    
    if (this.resultsSubmitted) {
      this.onSubmit();
    }
  }

  initForm(): void {
    const today = new Date();
    this.criteriaForm = this.formBuilder.group({
      fltDt: [today, [Validators.required]],
      fltNbr: ['', [Validators.required, Validators.pattern(/^[0-9]{1,4}$/)]],
      fltLeg: ['', [Validators.pattern(/^[0-9]{1,2}$/)]],
      originStn: ['', [Validators.maxLength(3)]],
      destStn: ['', [Validators.maxLength(3)]],
      eventWindow: ['all', []]
    });
  }

  formatDate(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
  }

  padFlightNumber(value: string): string {
    if (!value) return '';
    return value.padStart(4, '0');
  }

  onFlightNumberBlur(): void {
    const fltNbrControl = this.criteriaForm.get('fltNbr');
    if (fltNbrControl && fltNbrControl.value) {
      const paddedValue = this.padFlightNumber(fltNbrControl.value);
      fltNbrControl.setValue(paddedValue);
    }
  }

  padFlightLeg(value: string): string {
    if (!value) return '';
    return value.padStart(2, '0');
  }

  onFlightLegBlur(): void {
    const fltLegControl = this.criteriaForm.get('fltLeg');
    if (fltLegControl && fltLegControl.value) {
      const paddedValue = this.padFlightLeg(fltLegControl.value);
      fltLegControl.setValue(paddedValue);
    }
  }

  capitalizeStationCode(value: string): string {
    if (!value) return '';
    return value.toUpperCase();
  }

  onSubmit(): void {
    if (this.criteriaForm.invalid) {
      this.snackBar.open('Please fill in all required fields correctly', 'Close', { duration: 3000 });
      return;
    }

    // Collapse the search criteria section
    this.searchCriteriaCollapsed = true;
    
    this.loading = true;
    const formValue = this.criteriaForm.value;
    
    // Get sort parameters
    const sortParams = this.tableSortService.toQueryParams(
      this.tableSortService.getCurrentSortState(this.TABLE_ID)
    );

    const criteria: FlightEventsCriteria = {
      fltDt: formValue.fltDt instanceof Date ? this.formatDate(formValue.fltDt) : formValue.fltDt,
      fltNbr: this.padFlightNumber(formValue.fltNbr),
      fltLeg: this.padFlightLeg(formValue.fltLeg),
      originStn: this.capitalizeStationCode(formValue.originStn),
      destStn: this.capitalizeStationCode(formValue.destStn),
      eventWindow: formValue.eventWindow || 'all',
      isAdvanced: true,
      ...sortParams // Add sort parameters
    };

    this.reportService.getFlightEvents(criteria).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          // Flatten the array of flights into a flat array of events
          // response.data is Report01Response[] (array of flights)
          // Each flight has events array that we need to flatten and include flight details
          const flattenedEvents: FlightEvent[] = [];
          if (Array.isArray(response.data)) {
            response.data.forEach(flight => {
              if (flight.events && Array.isArray(flight.events)) {
                flight.events.forEach((event: any) => {
                  flattenedEvents.push({
                    eventType: event.eventType,
                    eventTimestamp: event.eventTime,
                    eventDescription: event.details,
                    stationCode: event.station,
                    flightNumber: flight.flightNumber,
                    flightDate: flight.flightDate,
                    flightLeg: flight.flightLeg || '',
                    originStation: flight.origin,
                    destinationStation: flight.destination,
                    aircraftId: flight.aircraftReg
                  } as any);
                });
              }
            });
          }
          this.dataSource.data = flattenedEvents;
          if (this.paginator) {
            this.paginator.firstPage();
          }
          this.resultsSubmitted = true;
          
          // Setup sort after data is loaded and table is rendered
          setTimeout(() => {
            this.setupSort();
          }, 0);
          
          if (this.dataSource.data.length === 0) {
            this.snackBar.open('No events found for the specified criteria', 'Close', { duration: 3000 });
          }
        } else {
          this.snackBar.open(response.message || 'Failed to retrieve events', 'Close', { duration: 3000 });
        }
      },
      error: (error) => {
        this.loading = false;
        this.snackBar.open('Error retrieving events: ' + (error.message || 'Unknown error'), 'Close', { duration: 5000 });
      }
    });
  }

  onReset(): void {
    this.criteriaForm.reset({ eventWindow: 'all' });
    this.resultsSubmitted = false;
    this.dataSource.data = [];
  }

  exportData(format: string): void {
    if (this.dataSource.data.length === 0) {
      this.snackBar.open('No data to export', 'Close', { duration: 3000 });
      return;
    }
    const timestamp = new Date().getTime();
    const filename = `flight_events_advanced_${timestamp}`;
    switch (format) {
      case 'csv': this.exportToCSV(filename); break;
      case 'excel': this.exportToCSV(filename); break;
      case 'json': this.exportToJSON(filename); break;
      case 'xml': this.exportToXML(filename); break;
      case 'pdf': this.exportToPDF(filename); break;
    }
  }

  private exportToCSV(filename: string): void {
    const headers = this.displayedColumns.join(',');
    const rows = this.dataSource.data.map(event => this.displayedColumns.map(col => `"${String((event as any)[col] || '').replace(/"/g, '""')}"`).join(','));
    const csv = [headers, ...rows].join('\n');
    this.downloadFile(csv, `${filename}.csv`, 'text/csv');
    this.snackBar.open('Exported successfully', 'Close', { duration: 3000 });
  }

  private exportToJSON(filename: string): void {
    const json = JSON.stringify(this.dataSource.data, null, 2);
    this.downloadFile(json, `${filename}.json`, 'application/json');
    this.snackBar.open('Exported successfully', 'Close', { duration: 3000 });
  }

  private exportToXML(filename: string): void {
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<events>\n';
    this.dataSource.data.forEach(event => {
      xml += '  <event>\n';
      this.displayedColumns.forEach(col => xml += `    <${col}>${this.escapeXML(String((event as any)[col] || ''))}</${col}>\n`);
      xml += '  </event>\n';
    });
    xml += '</events>';
    this.downloadFile(xml, `${filename}.xml`, 'application/xml');
    this.snackBar.open('Exported successfully', 'Close', { duration: 3000 });
  }

  private exportToPDF(filename: string): void {
    const printWindow = window.open('', '', 'width=800,height=600');
    if (!printWindow) return;
    let html = '<html><head><title>Flight Events Report</title><style>table{border-collapse:collapse;width:100%;}th,td{border:1px solid #ddd;padding:8px;}th{background:#667eea;color:white;}</style></head><body><h2>Flight Events (Advanced)</h2><table><thead><tr>';
    this.displayedColumns.forEach(col => html += `<th>${col}</th>`);
    html += '</tr></thead><tbody>';
    this.dataSource.data.forEach(event => {
      html += '<tr>';
      this.displayedColumns.forEach(col => html += `<td>${(event as any)[col] || ''}</td>`);
      html += '</tr>';
    });
    html += '</tbody></table></body></html>';
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.print();
  }

  private escapeXML(str: string): string { return str.replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c] || c)); }
  private downloadFile(content: string, filename: string, mimeType: string): void {
    const blob = new Blob([content], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }
}
