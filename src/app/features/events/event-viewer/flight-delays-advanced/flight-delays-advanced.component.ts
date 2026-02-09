import { Component, OnInit, ViewChild, AfterViewInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EventService } from '../../../../core/services/event.service';
import { FlightDelaysCriteria, FlightDelay } from '../../../../core/models/event.models';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort } from '@angular/material/sort';
import { TableSortService } from '../../../../core/services/table-sort.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { BreadcrumbItem } from '../../../../shared/components/breadcrumb/breadcrumb.component';
@Component({
  selector: 'app-flight-delays-advanced',
  templateUrl: './flight-delays-advanced.component.html',
  styleUrls: ['./flight-delays-advanced.component.scss']
})
export class FlightDelaysAdvancedComponent implements OnInit, AfterViewInit, OnDestroy {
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
  dataSource = new MatTableDataSource<FlightDelay>([]);
  resultsSubmitted = false;
  searchCriteriaCollapsed = false;
  displayedColumns: string[] = ['flightDate', 'flightNumber', 'flightLeg', 'originStation', 'destinationStation', 'delayReason', 'delayMinutes', 'delayTimestamp'];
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
    const tableId = 'flight-delays-table';
    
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
          const formValue = this.criteriaForm.value;
          const criteria: FlightDelaysCriteria = {
            ...formValue,
            fltDt: formValue.fltDt instanceof Date ? this.formatDate(formValue.fltDt) : formValue.fltDt,
            fltNbr: this.padFlightNumber(formValue.fltNbr),
            fltLeg: formValue.fltLeg ? this.padFlightLeg(formValue.fltLeg) : '',
            originStn: this.capitalizeStationCode(formValue.originStn),
            destStn: this.capitalizeStationCode(formValue.destStn),
            sortBy: this.sort.active,
            sortOrder: this.sort.direction as 'asc' | 'desc'
          };

          this.tableSortService.setSortState(tableId, {
            active: this.sort.active,
            direction: this.sort.direction
          });

          this.loading = true;
          this.reportService.getFlightDelays(criteria).subscribe({
            next: (response) => {
              this.loading = false;
              if (response.success) {
                const flattenedDelays: FlightDelay[] = [];
                if (Array.isArray(response.data)) {
                  response.data.forEach(flight => {
                    if (flight.delays && Array.isArray(flight.delays)) {
                      flight.delays.forEach((delay: any) => {
                        flattenedDelays.push({
                          flightNumber: flight.flightNumber,
                          flightDate: flight.flightDate,
                          flightLeg: flight.flightLeg || '',
                          originStation: flight.origin,
                          destinationStation: flight.destination,
                          delayReason: delay.delayReason,
                          delayMinutes: delay.delayMinutes,
                          delayTimestamp: delay.timestamp
                        } as any);
                      });
                    }
                  });
                }
                this.dataSource.data = flattenedDelays;
                if (this.paginator) {
                  this.paginator.firstPage();
                }
              }
            },
            error: (error) => {
              this.loading = false;
              this.snackBar.open('Error sorting delays: ' + (error.message || 'Unknown error'), 'Close', { duration: 5000 });
            }
          });
        });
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
      minDelayMinutes: ['', [Validators.min(1), Validators.pattern(/^[0-9]+$/)]]
    });
  }

  formatDate(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
  }

  padFlightNumber(value: string | null): string {
    return value ? value.padStart(4, '0') : '';
  }

  padFlightLeg(value: string | null): string {
    return value ? value.padStart(2, '0') : '';
  }

  capitalizeStationCode(value: string | null): string {
    return value ? value.toUpperCase() : '';
  }

  onFlightNumberBlur(): void {
    const fltNbrControl = this.criteriaForm.get('fltNbr');
    if (fltNbrControl && fltNbrControl.value) {
      const paddedValue = this.padFlightNumber(fltNbrControl.value);
      fltNbrControl.setValue(paddedValue);
    }
  }

  onFlightLegBlur(): void {
    const fltLegControl = this.criteriaForm.get('fltLeg');
    if (fltLegControl && fltLegControl.value) {
      const paddedValue = this.padFlightLeg(fltLegControl.value);
      fltLegControl.setValue(paddedValue);
    }
  }

  onOriginStationBlur(): void {
    const originStnControl = this.criteriaForm.get('originStn');
    if (originStnControl && originStnControl.value) {
      const capitalizedValue = this.capitalizeStationCode(originStnControl.value);
      originStnControl.setValue(capitalizedValue);
    }
  }

  onDestStationBlur(): void {
    const destStnControl = this.criteriaForm.get('destStn');
    if (destStnControl && destStnControl.value) {
      const capitalizedValue = this.capitalizeStationCode(destStnControl.value);
      destStnControl.setValue(capitalizedValue);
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
    const criteria: FlightDelaysCriteria = {
      ...formValue,
      fltDt: formValue.fltDt instanceof Date ? this.formatDate(formValue.fltDt) : formValue.fltDt,
      fltNbr: this.padFlightNumber(formValue.fltNbr),
      fltLeg: formValue.fltLeg ? this.padFlightLeg(formValue.fltLeg) : '',
      originStn: this.capitalizeStationCode(formValue.originStn),
      destStn: this.capitalizeStationCode(formValue.destStn)
    };

    this.reportService.getFlightDelays(criteria).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          // Flatten the array of flights into a flat array of delays
          // response.data is Report05Response[] (array of flights)
          // Each flight has delays array that we need to flatten and include flight details
          const flattenedDelays: FlightDelay[] = [];
          if (Array.isArray(response.data)) {
            response.data.forEach(flight => {
              if (flight.delays && Array.isArray(flight.delays)) {
                flight.delays.forEach((delay: any) => {
                  flattenedDelays.push({
                    flightNumber: flight.flightNumber,
                    flightDate: flight.flightDate,
                    flightLeg: flight.flightLeg || '',
                    originStation: flight.origin,
                    destinationStation: flight.destination,
                    delayReason: delay.delayReason,
                    delayMinutes: delay.delayMinutes,
                    delayTimestamp: delay.timestamp
                  } as any);
                });
              }
            });
          }
          this.dataSource.data = flattenedDelays;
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
            this.snackBar.open('No delays found for the specified criteria', 'Close', { duration: 3000 });
          }
        } else {
          this.snackBar.open(response.message || 'Failed to retrieve delays', 'Close', { duration: 3000 });
        }
      },
      error: (error) => {
        this.loading = false;
        this.snackBar.open('Error retrieving delays: ' + (error.message || 'Unknown error'), 'Close', { duration: 5000 });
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
    const timestamp = new Date().getTime(); const filename = `flight_delays_advanced_${timestamp}`;
    switch (format) { case 'csv': case 'excel': this.exportToCSV(filename); break; case 'json': this.exportToJSON(filename); break; case 'xml': this.exportToXML(filename); break; case 'pdf': this.exportToPDF(filename); break; }
  }
  private exportToCSV(filename: string): void { const headers = this.displayedColumns.join(','); const rows = this.dataSource.data.map(item => this.displayedColumns.map(col => `"${String((item as any)[col] || '').replace(/"/g, '""')}"`).join(',')); this.downloadFile([headers, ...rows].join('\n'), `${filename}.csv`, 'text/csv'); this.snackBar.open('Exported successfully', 'Close', { duration: 3000 }); }
  private exportToJSON(filename: string): void { this.downloadFile(JSON.stringify(this.dataSource.data, null, 2), `${filename}.json`, 'application/json'); this.snackBar.open('Exported successfully', 'Close', { duration: 3000 }); }
  private exportToXML(filename: string): void { let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<delays>\n'; this.dataSource.data.forEach(item => { xml += '  <delay>\n'; this.displayedColumns.forEach(col => xml += `    <${col}>${this.escapeXML(String((item as any)[col] || ''))}</${col}>\n`); xml += '  </delay>\n'; }); xml += '</delays>'; this.downloadFile(xml, `${filename}.xml`, 'application/xml'); this.snackBar.open('Exported successfully', 'Close', { duration: 3000 }); }
  private exportToPDF(filename: string): void { const w = window.open('', '', 'width=800,height=600'); if (!w) return; let html = '<html><head><title>Delays</title><style>table{border-collapse:collapse;width:100%;}th,td{border:1px solid #ddd;padding:8px;}th{background:#667eea;color:white;}</style></head><body><h2>Flight Delays (Advanced)</h2><table><thead><tr>'; this.displayedColumns.forEach(col => html += `<th>${col}</th>`); html += '</tr></thead><tbody>'; this.dataSource.data.forEach(item => { html += '<tr>'; this.displayedColumns.forEach(col => html += `<td>${(item as any)[col] || ''}</td>`); html += '</tr>'; }); html += '</tbody></table></body></html>'; w.document.write(html); w.document.close(); w.print(); }
  private escapeXML(str: string): string { return str.replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c] || c)); }
  private downloadFile(content: string, filename: string, mimeType: string): void { const blob = new Blob([content], { type: mimeType }); const url = window.URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = filename; document.body.appendChild(link); link.click(); document.body.removeChild(link); window.URL.revokeObjectURL(url); }
}
