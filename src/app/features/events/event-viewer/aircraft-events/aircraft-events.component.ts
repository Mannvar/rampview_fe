import { Component, OnInit, ViewChild, AfterViewInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EventService } from '../../../../core/services/event.service';
import { AircraftEventsCriteria, AircraftEvent } from '../../../../core/models/event.models';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort } from '@angular/material/sort';
import { TableSortService } from '../../../../core/services/table-sort.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { BreadcrumbItem } from '../../../../shared/components/breadcrumb/breadcrumb.component';
@Component({
  selector: 'app-aircraft-events',
  templateUrl: './aircraft-events.component.html',
  styleUrls: ['./aircraft-events.component.scss']
})
export class AircraftEventsComponent implements OnInit, AfterViewInit, OnDestroy {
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
  dataSource = new MatTableDataSource<AircraftEvent>([]);
  resultsSubmitted = false;
  searchCriteriaCollapsed = false;
  displayedColumns: string[] = ['aircraftId', 'eventType', 'eventTimestamp', 'eventDescription', 'stationCode', 'flightNumber'];
  private destroy$ = new Subject<void>();
  private sortSubscriptionInitialized = false;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort, { static: false }) sort!: MatSort;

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
    const tableId = 'aircraft-events-table';
    
    // Restore saved sort state
    const savedSort = this.tableSortService.getCurrentSortState(tableId);
    if (savedSort && this.sort) {
      this.sort.active = savedSort.active;
      this.sort.direction = savedSort.direction;
    }

    // Subscribe to sort changes
    if (this.sort) {
      this.sort.sortChange
        .pipe(takeUntil(this.destroy$))
        .subscribe(() => {
          const criteria: AircraftEventsCriteria = {
            ...this.criteriaForm.value,
            aircraftId: this.capitalizeAircraftId(this.criteriaForm.value.aircraftId),
            startDate: this.criteriaForm.value.startDate instanceof Date ? this.formatDate(this.criteriaForm.value.startDate) : this.criteriaForm.value.startDate,
            endDate: this.criteriaForm.value.endDate instanceof Date ? this.formatDate(this.criteriaForm.value.endDate) : this.criteriaForm.value.endDate,
            sortBy: this.sort.active,
            sortOrder: this.sort.direction as 'asc' | 'desc'
          };

          this.tableSortService.setSortState(tableId, {
            active: this.sort.active,
            direction: this.sort.direction
          });

          this.loading = true;
          this.reportService.getAircraftEvents(criteria).subscribe({
            next: (response) => {
              this.loading = false;
              if (response.success) {
                this.dataSource.data = response.data.events;
                if (this.paginator) {
                  this.paginator.firstPage();
                }
              }
            },
            error: (error) => {
              this.loading = false;
              this.snackBar.open('Error sorting events: ' + (error.message || 'Unknown error'), 'Close', { duration: 5000 });
            }
          });
        });
    }
  }

  initForm(): void {
    const today = new Date();
    this.criteriaForm = this.formBuilder.group({
      aircraftId: ['', [Validators.required, Validators.maxLength(10)]],
      startDate: [today, [Validators.required]],
      endDate: [today, [Validators.required]]
    });
  }

  formatDate(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
  }

  capitalizeAircraftId(value: string | null): string {
    return value ? value.toUpperCase() : '';
  }

  onAircraftIdBlur(): void {
    const aircraftIdControl = this.criteriaForm.get('aircraftId');
    if (aircraftIdControl && aircraftIdControl.value) {
      const capitalizedValue = this.capitalizeAircraftId(aircraftIdControl.value);
      aircraftIdControl.setValue(capitalizedValue);
    }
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
    const criteria: AircraftEventsCriteria = {
      ...formValue,
      aircraftId: this.capitalizeAircraftId(formValue.aircraftId),
      startDate: formValue.startDate instanceof Date ? this.formatDate(formValue.startDate) : formValue.startDate,
      endDate: formValue.endDate instanceof Date ? this.formatDate(formValue.endDate) : formValue.endDate
    };

    this.reportService.getAircraftEvents(criteria).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          this.dataSource.data = response.data.events;
          if (this.paginator) {
            this.dataSource.paginator = this.paginator;
            this.paginator.firstPage();
          }
          this.resultsSubmitted = true;
          
          // Setup sort after data loads and DOM updates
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
    this.criteriaForm.reset();
    this.resultsSubmitted = false;
    this.dataSource.data = [];
  }

  exportData(format: string): void {
    if (this.dataSource.data.length === 0) { this.snackBar.open('No data to export', 'Close', { duration: 3000 }); return; }
    const timestamp = new Date().getTime(); const filename = `aircraft_events_${timestamp}`;
    switch (format) { case 'csv': case 'excel': this.exportToCSV(filename); break; case 'json': this.exportToJSON(filename); break; case 'xml': this.exportToXML(filename); break; case 'pdf': this.exportToPDF(filename); break; }
  }
  private exportToCSV(filename: string): void { const headers = this.displayedColumns.join(','); const rows = this.dataSource.data.map(item => this.displayedColumns.map(col => `"${String((item as any)[col] || '').replace(/"/g, '""')}"`).join(',')); this.downloadFile([headers, ...rows].join('\n'), `${filename}.csv`, 'text/csv'); this.snackBar.open('Exported successfully', 'Close', { duration: 3000 }); }
  private exportToJSON(filename: string): void { this.downloadFile(JSON.stringify(this.dataSource.data, null, 2), `${filename}.json`, 'application/json'); this.snackBar.open('Exported successfully', 'Close', { duration: 3000 }); }
  private exportToXML(filename: string): void { let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<events>\n'; this.dataSource.data.forEach(item => { xml += '  <event>\n'; this.displayedColumns.forEach(col => xml += `    <${col}>${this.escapeXML(String((item as any)[col] || ''))}</${col}>\n`); xml += '  </event>\n'; }); xml += '</events>'; this.downloadFile(xml, `${filename}.xml`, 'application/xml'); this.snackBar.open('Exported successfully', 'Close', { duration: 3000 }); }
  private exportToPDF(filename: string): void { const w = window.open('', '', 'width=800,height=600'); if (!w) return; let html = '<html><head><title>Aircraft Events</title><style>table{border-collapse:collapse;width:100%;}th,td{border:1px solid #ddd;padding:8px;}th{background:#667eea;color:white;}</style></head><body><h2>Aircraft Events</h2><table><thead><tr>'; this.displayedColumns.forEach(col => html += `<th>${col}</th>`); html += '</tr></thead><tbody>'; this.dataSource.data.forEach(item => { html += '<tr>'; this.displayedColumns.forEach(col => html += `<td>${(item as any)[col] || ''}</td>`); html += '</tr>'; }); html += '</tbody></table></body></html>'; w.document.write(html); w.document.close(); w.print(); }
  private escapeXML(str: string): string { return str.replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c] || c)); }
  private downloadFile(content: string, filename: string, mimeType: string): void { const blob = new Blob([content], { type: mimeType }); const url = window.URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = filename; document.body.appendChild(link); link.click(); document.body.removeChild(link); window.URL.revokeObjectURL(url); }
}
