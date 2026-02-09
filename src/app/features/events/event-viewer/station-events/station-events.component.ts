import { Component, OnInit, ViewChild, AfterViewInit, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EventService } from '../../../../core/services/event.service';
import { StationEventsCriteria, StationEvent } from '../../../../core/models/event.models';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { TableSortService } from '../../../../core/services/table-sort.service';

import { BreadcrumbItem } from '../../../../shared/components/breadcrumb/breadcrumb.component';
@Component({
  selector: 'app-station-events',
  templateUrl: './station-events.component.html',
  styleUrls: ['./station-events.component.scss']
})
export class StationEventsComponent implements OnInit, AfterViewInit {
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
  dataSource = new MatTableDataSource<StationEvent>([]);
  resultsSubmitted = false;
  searchCriteriaCollapsed = false;
  displayedColumns: string[] = ['stationCode', 'eventType', 'eventTimestamp', 'eventDescription', 'flightNumber', 'aircraftId'];
  
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort, { static: false }) sort!: MatSort;
  
  private readonly TABLE_ID = 'station-events-table';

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
      stationCode: ['', [Validators.required, Validators.maxLength(3), Validators.pattern(/^[A-Za-z]{3}$/)]],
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
    
    const criteria: StationEventsCriteria = {
      ...formValue,
      startDate: formValue.startDate instanceof Date ? this.formatDate(formValue.startDate) : formValue.startDate,
      endDate: formValue.endDate instanceof Date ? this.formatDate(formValue.endDate) : formValue.endDate,
      ...sortParams // Add sort parameters
    };

    this.reportService.getStationEvents(criteria).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          // Backend already returns correct field names, no mapping needed
          this.dataSource.data = response.data.events;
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
    this.criteriaForm.reset();
    this.resultsSubmitted = false;
    this.dataSource.data = [];
  }

  exportData(format: string): void {
    if (this.dataSource.data.length === 0) { this.snackBar.open('No data to export', 'Close', { duration: 3000 }); return; }
    const timestamp = new Date().getTime(); const filename = `station_events_${timestamp}`;
    switch (format) { case 'csv': case 'excel': this.exportToCSV(filename); break; case 'json': this.exportToJSON(filename); break; case 'xml': this.exportToXML(filename); break; case 'pdf': this.exportToPDF(filename); break; }
  }
  private exportToCSV(filename: string): void { const headers = this.displayedColumns.join(','); const rows = this.dataSource.data.map(item => this.displayedColumns.map(col => `"${String((item as any)[col] || '').replace(/"/g, '""')}"`).join(',')); this.downloadFile([headers, ...rows].join('\n'), `${filename}.csv`, 'text/csv'); this.snackBar.open('Exported successfully', 'Close', { duration: 3000 }); }
  private exportToJSON(filename: string): void { this.downloadFile(JSON.stringify(this.dataSource.data, null, 2), `${filename}.json`, 'application/json'); this.snackBar.open('Exported successfully', 'Close', { duration: 3000 }); }
  private exportToXML(filename: string): void { let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<events>\n'; this.dataSource.data.forEach(item => { xml += '  <event>\n'; this.displayedColumns.forEach(col => xml += `    <${col}>${this.escapeXML(String((item as any)[col] || ''))}</${col}>\n`); xml += '  </event>\n'; }); xml += '</events>'; this.downloadFile(xml, `${filename}.xml`, 'application/xml'); this.snackBar.open('Exported successfully', 'Close', { duration: 3000 }); }
  private exportToPDF(filename: string): void { const w = window.open('', '', 'width=800,height=600'); if (!w) return; let html = '<html><head><title>Station Events</title><style>table{border-collapse:collapse;width:100%;}th,td{border:1px solid #ddd;padding:8px;}th{background:#667eea;color:white;}</style></head><body><h2>Station Events</h2><table><thead><tr>'; this.displayedColumns.forEach(col => html += `<th>${col}</th>`); html += '</tr></thead><tbody>'; this.dataSource.data.forEach(item => { html += '<tr>'; this.displayedColumns.forEach(col => html += `<td>${(item as any)[col] || ''}</td>`); html += '</tr>'; }); html += '</tbody></table></body></html>'; w.document.write(html); w.document.close(); w.print(); }
  private escapeXML(str: string): string { return str.replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c] || c)); }
  private downloadFile(content: string, filename: string, mimeType: string): void { const blob = new Blob([content], { type: mimeType }); const url = window.URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = filename; document.body.appendChild(link); link.click(); document.body.removeChild(link); window.URL.revokeObjectURL(url); }
}
