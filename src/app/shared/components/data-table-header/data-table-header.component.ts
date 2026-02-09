import { Component, Input, Output, EventEmitter, ViewChild, OnInit } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';

export interface ExportFormat {
  value: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-data-table-header',
  templateUrl: './data-table-header.component.html',
  styleUrls: ['./data-table-header.component.scss']
})
export class DataTableHeaderComponent implements OnInit {
  @Input() title = '';
  @Input() subtitle = '';
  @Input() totalRecords = 0;
  @Input() pageSizeOptions: number[] = [5, 10, 25, 50, 100];
  @Input() defaultPageSize = 10;
  @Input() showExportButton = true;
  @Input() exportFormats: string[] | ExportFormat[] = ['csv', 'excel', 'json', 'xml', 'pdf'];

  @Output() exportData = new EventEmitter<string>();

  @ViewChild(MatPaginator, { static: true }) paginator!: MatPaginator;

  formatsToDisplay: ExportFormat[] = [];

  private defaultFormatMap: { [key: string]: ExportFormat } = {
    csv: { value: 'csv', label: 'Export as CSV', icon: 'description' },
    excel: { value: 'excel', label: 'Export as Excel', icon: 'table_chart' },
    json: { value: 'json', label: 'Export as JSON', icon: 'code' },
    xml: { value: 'xml', label: 'Export as XML', icon: 'integration_instructions' },
    pdf: { value: 'pdf', label: 'Export as PDF', icon: 'picture_as_pdf' }
  };

  ngOnInit(): void {
    this.updateFormatsToDisplay();
  }

  private updateFormatsToDisplay(): void {
    if (this.exportFormats.length === 0) {
      this.formatsToDisplay = [];
      return;
    }

    // Check if first element is a string or object
    if (typeof this.exportFormats[0] === 'string') {
      this.formatsToDisplay = (this.exportFormats as string[])
        .map(format => this.defaultFormatMap[format])
        .filter(format => format !== undefined);
    } else {
      this.formatsToDisplay = this.exportFormats as ExportFormat[];
    }
  }

  onExport(format: string): void {
    this.exportData.emit(format);
  }

  getPaginator(): MatPaginator {
    return this.paginator;
  }
}
