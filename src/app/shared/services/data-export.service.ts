import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({
  providedIn: 'root'
})
export class DataExportService {
  constructor(private snackBar: MatSnackBar) {}

  /**
   * Export data to CSV format
   */
  exportToCSV<T>(data: T[], columns: string[], filename: string): void {
    if (!this.validateData(data)) return;

    const headers = columns.join(',');
    const rows = data.map(item => 
      columns.map(col => this.escapeCSV(String((item as any)[col] || ''))).join(',')
    );
    const csv = [headers, ...rows].join('\n');
    
    this.downloadFile(csv, `${filename}.csv`, 'text/csv');
    this.showSuccess('CSV');
  }

  /**
   * Export data to JSON format
   */
  exportToJSON<T>(data: T[], filename: string): void {
    if (!this.validateData(data)) return;

    const json = JSON.stringify(data, null, 2);
    this.downloadFile(json, `${filename}.json`, 'application/json');
    this.showSuccess('JSON');
  }

  /**
   * Export data to XML format
   */
  exportToXML<T>(data: T[], columns: string[], filename: string, rootElement = 'items', itemElement = 'item'): void {
    if (!this.validateData(data)) return;

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<${rootElement}>\n`;
    data.forEach(item => {
      xml += `  <${itemElement}>\n`;
      columns.forEach(col => {
        const value = this.escapeXML(String((item as any)[col] || ''));
        xml += `    <${col}>${value}</${col}>\n`;
      });
      xml += `  </${itemElement}>\n`;
    });
    xml += `</${rootElement}>`;
    
    this.downloadFile(xml, `${filename}.xml`, 'application/xml');
    this.showSuccess('XML');
  }

  /**
   * Export data to PDF by opening print dialog
   */
  exportToPDF<T>(data: T[], columns: string[], title: string): void {
    if (!this.validateData(data)) return;

    const printWindow = window.open('', '', 'width=800,height=600');
    if (!printWindow) {
      this.snackBar.open('Unable to open print window. Please check popup blocker.', 'Close', { duration: 3000 });
      return;
    }

    let html = `
      <html>
        <head>
          <title>${title}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h2 { color: #333; margin-bottom: 20px; }
            table { border-collapse: collapse; width: 100%; margin-top: 10px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #667eea; color: white; font-weight: bold; }
            tr:nth-child(even) { background-color: #f9f9f9; }
            @media print {
              button { display: none; }
            }
          </style>
        </head>
        <body>
          <h2>${title}</h2>
          <table>
            <thead>
              <tr>`;
    
    columns.forEach(col => html += `<th>${this.formatColumnName(col)}</th>`);
    html += '</tr></thead><tbody>';
    
    data.forEach(item => {
      html += '<tr>';
      columns.forEach(col => html += `<td>${this.escapeHTML(String((item as any)[col] || ''))}</td>`);
      html += '</tr>';
    });
    
    html += '</tbody></table></body></html>';
    
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.print();
    this.showSuccess('PDF');
  }

  /**
   * Validate data before export
   */
  private validateData<T>(data: T[]): boolean {
    if (!data || data.length === 0) {
      this.snackBar.open('No data to export', 'Close', { duration: 3000 });
      return false;
    }
    return true;
  }

  /**
   * Escape CSV special characters
   */
  private escapeCSV(value: string): string {
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  }

  /**
   * Escape XML special characters
   */
  private escapeXML(str: string): string {
    return str.replace(/[<>&'"]/g, c => {
      const map: { [key: string]: string } = {
        '<': '&lt;',
        '>': '&gt;',
        '&': '&amp;',
        "'": '&apos;',
        '"': '&quot;'
      };
      return map[c] || c;
    });
  }

  /**
   * Escape HTML special characters
   */
  private escapeHTML(str: string): string {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  /**
   * Format column name for display
   */
  private formatColumnName(name: string): string {
    return name
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim();
  }

  /**
   * Download file to user's device
   */
  private downloadFile(content: string, filename: string, mimeType: string): void {
    const blob = new Blob([content], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  /**
   * Show success message
   */
  private showSuccess(format: string): void {
    this.snackBar.open(`Exported successfully as ${format}`, 'Close', { duration: 3000 });
  }

  /**
   * Generate filename with timestamp
   */
  generateFilename(prefix: string): string {
    const timestamp = new Date().getTime();
    return `${prefix}_${timestamp}`;
  }
}
