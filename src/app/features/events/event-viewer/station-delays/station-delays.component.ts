import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EventService } from '../../../../core/services/event.service';
import { StationDelaysCriteria, StationDelay } from '../../../../core/models/event.models';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BreadcrumbItem } from '../../../../shared/components/breadcrumb/breadcrumb.component';

@Component({
  selector: 'app-station-delays',
  templateUrl: './station-delays.component.html',
  styleUrls: ['./station-delays.component.scss']
})
export class StationDelaysComponent implements OnInit {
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
  delays: StationDelay[] = [];
  resultsSubmitted = false;
  searchCriteriaCollapsed = false;
  displayedColumns: string[] = ['stationCode', 'flightNumber', 'flightDate', 'delayReason', 'delayMinutes', 'delayTimestamp'];

  constructor(
    private formBuilder: FormBuilder,
    private reportService: EventService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  initForm(): void {
    const today = new Date();
    this.criteriaForm = this.formBuilder.group({
      stationCode: ['', [Validators.required, Validators.maxLength(3), Validators.pattern(/^[A-Z]{3}$/)]],
      startDate: [today, [Validators.required]],
      endDate: [today, [Validators.required]],
      minDelayMinutes: ['', [Validators.pattern(/^[0-9]+$/)]]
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
    const criteria: StationDelaysCriteria = {
      ...formValue,
      startDate: formValue.startDate instanceof Date ? this.formatDate(formValue.startDate) : formValue.startDate,
      endDate: formValue.endDate instanceof Date ? this.formatDate(formValue.endDate) : formValue.endDate
    };

    this.reportService.getStationDelays(criteria).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          // Map API fields to template field names
          this.delays = response.data.delays.map((delay: any) => ({
            stationCode: (response.data as any).stationCode,
            flightNumber: delay.flightNumber,
            flightDate: criteria.startDate,
            delayReason: delay.delayReason,
            delayMinutes: delay.delayMinutes,
            delayTimestamp: delay.timestamp
          }));
          this.resultsSubmitted = true;
          if (this.delays.length === 0) {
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
    this.delays = [];
  }

  exportData(format: string): void {
    if (this.delays.length === 0) { this.snackBar.open('No data to export', 'Close', { duration: 3000 }); return; }
    const timestamp = new Date().getTime(); const filename = `station_delays_${timestamp}`;
    switch (format) { case 'csv': case 'excel': this.exportToCSV(filename); break; case 'json': this.exportToJSON(filename); break; case 'xml': this.exportToXML(filename); break; case 'pdf': this.exportToPDF(filename); break; }
  }
  private exportToCSV(filename: string): void { const headers = this.displayedColumns.join(','); const rows = this.delays.map(item => this.displayedColumns.map(col => `"${String((item as any)[col] || '').replace(/"/g, '""')}"`).join(',')); this.downloadFile([headers, ...rows].join('\n'), `${filename}.csv`, 'text/csv'); this.snackBar.open('Exported successfully', 'Close', { duration: 3000 }); }
  private exportToJSON(filename: string): void { this.downloadFile(JSON.stringify(this.delays, null, 2), `${filename}.json`, 'application/json'); this.snackBar.open('Exported successfully', 'Close', { duration: 3000 }); }
  private exportToXML(filename: string): void { let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<delays>\n'; this.delays.forEach(item => { xml += '  <delay>\n'; this.displayedColumns.forEach(col => xml += `    <${col}>${this.escapeXML(String((item as any)[col] || ''))}</${col}>\n`); xml += '  </delay>\n'; }); xml += '</delays>'; this.downloadFile(xml, `${filename}.xml`, 'application/xml'); this.snackBar.open('Exported successfully', 'Close', { duration: 3000 }); }
  private exportToPDF(filename: string): void { const w = window.open('', '', 'width=800,height=600'); if (!w) return; let html = '<html><head><title>Station Delays</title><style>table{border-collapse:collapse;width:100%;}th,td{border:1px solid #ddd;padding:8px;}th{background:#667eea;color:white;}</style></head><body><h2>Station Delays</h2><table><thead><tr>'; this.displayedColumns.forEach(col => html += `<th>${col}</th>`); html += '</tr></thead><tbody>'; this.delays.forEach(item => { html += '<tr>'; this.displayedColumns.forEach(col => html += `<td>${(item as any)[col] || ''}</td>`); html += '</tr>'; }); html += '</tbody></table></body></html>'; w.document.write(html); w.document.close(); w.print(); }
  private escapeXML(str: string): string { return str.replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c] || c)); }
  private downloadFile(content: string, filename: string, mimeType: string): void { const blob = new Blob([content], { type: mimeType }); const url = window.URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = filename; document.body.appendChild(link); link.click(); document.body.removeChild(link); window.URL.revokeObjectURL(url); }
}
