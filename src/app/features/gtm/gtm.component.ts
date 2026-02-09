import { Component, OnInit, ViewChild, AfterViewInit, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { ConfirmDialogComponent } from './confirm-dialog/confirm-dialog.component';
import { BaseTableDirective } from '../../shared/directives/base-table.directive';
import { DataExportService } from '../../shared/services/data-export.service';
import { DataTableHeaderComponent } from '../../shared/components/data-table-header/data-table-header.component';
import { GtmService } from '../../core/services/gtm.service';
import { BreadcrumbItem } from '../../shared/components/breadcrumb/breadcrumb.component';

interface GtmTableRow {
  id: number;
  table: string;
  defaultColumnOrder: string;
  validationClass: string;
  excludeFilter: boolean;
  defaultFilter: string;
  complyWithFilter: boolean;
  excludeSort: boolean;
  excludeColumnsButton: boolean;
  excludeCopyButton: boolean;
  lastUser: string;
  lastModified: Date;
  lastAction: string;
  versionNumber: number;
  function: string;
  isEditing?: boolean;
  isNew?: boolean;
}

@Component({
  selector: 'app-gtm',
  templateUrl: './gtm.component.html',
  styleUrls: ['./gtm.component.scss']
})
export class GtmComponent extends BaseTableDirective<GtmTableRow> implements OnInit, AfterViewInit {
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

  searchCriteriaCollapsed = false;
  
  gtmOptions: string[] = [
    'GTM Table Definition',
    'GTM Column Definition',
    'ACARS Message Type',
    'Aircraft Activity Type',
    'Aircraft Alert Type',
    'Aircraft Exception Type',
    'Application',
    'CAT Status',
    'Color',
    'Color Tip',
    'Data Types',
    'Departments',
    'Discarded Reasons',
    'Event Processing Action Code',
    'Event Type Organization',
    'Field Names',
    'Fleet',
    'Fleet/Series',
    'Flight Activity Type',
    'Flight Alert Type',
    'Flight Desk Category',
    'Flight Exception Type',
    'Holiday',
    'Initial Fuel Categories',
    'Initial Fuel Quantities',
    'Input Error Types',
    'Java Method Parameters',
    'Java Methods',
    'Job Code Role Xref',
    'Launch Status',
    'Message Generator',
    'Message Types',
    'Missing Event Types',
    'Maintenance Status',
    'Organizations',
    'Org Task Priorities',
    'Parameters',
    'Roles',
    'Sound File',
    'Source Queues',
    'Station Alert Types',
    'Station Conditions',
    'Stations',
    'Station Departments',
    'Station Vendor',
    'Switched Message Address Types',
    'System Generated Reasons',
    'Task Source Weights',
    'Task Statuses',
    'Task Types',
    'Vendor',
    'Weather Message Types'
  ];

  filteredOptions!: Observable<string[]>;
  selectedOptionControl = new FormControl('');
  searchForm!: FormGroup;
  
  displayedColumns: string[] = [
    'actions',
    'table',
    'defaultColumnOrder',
    'validationClass',
    'excludeFilter',
    'defaultFilter',
    'complyWithFilter',
    'excludeSort',
    'excludeColumnsButton',
    'excludeCopyButton',
    'lastUser',
    'lastModified',
    'lastAction',
    'versionNumber',
    'function'
  ];
  
  override dataSource = new MatTableDataSource<GtmTableRow>([]);
  showTable = false;
  loading = false;
  editingRows: { [key: number]: FormGroup } = {};
  
  @ViewChild(DataTableHeaderComponent) headerComponent!: DataTableHeaderComponent;

  // Provide paginator from the header component
  get paginator(): MatPaginator | undefined {
    return this.headerComponent?.paginator;
  }

  constructor(
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    exportService: DataExportService,
    private gtmService: GtmService
  ) {
    super(exportService);
  }

  ngOnInit(): void {
    this.searchForm = this.fb.group({
      selectedOption: ['']
    });

    this.filteredOptions = this.selectedOptionControl.valueChanges.pipe(
      startWith(''),
      map(value => this._filter(value || ''))
    );
  }

  override ngAfterViewInit(): void {
    super.ngAfterViewInit();
  }

  private _filter(value: string): string[] {
    const filterValue = value.toLowerCase();
    return this.gtmOptions.filter(option => 
      option.toLowerCase().includes(filterValue)
    );
  }

  onSubmit(): void {
    const selectedOption = this.selectedOptionControl.value;
    if (!selectedOption) {
      this.snackBar.open('Please select an option', 'Close');
      return;
    }

    this.loading = true;
    
    this.gtmService.getTableData(selectedOption, {
      page: 1,
      pageSize: 100,
      sortBy: 'id',
      sortOrder: 'asc'
    }).subscribe({
      next: (response) => {
        // Convert lastModified string to Date for display
        const data = response.records.map(record => ({
          ...record,
          lastModified: new Date(record.lastModified)
        }));
        this.updateData(data);
        this.showTable = true;
        this.loading = false;
        this.snackBar.open(`Loaded ${response.totalCount} records for: ${selectedOption}`, 'Close', { duration: 3000 });
      },
      error: (error) => {
        console.error('Error loading GTM data:', error);
        this.loading = false;
        this.snackBar.open('Error loading GTM data', 'Close', { duration: 3000 });
      }
    });
  }

  editRow(row: GtmTableRow): void {
    row.isEditing = true;
    this.editingRows[row.id] = this.fb.group({
      table: [row.table],
      defaultColumnOrder: [row.defaultColumnOrder],
      validationClass: [row.validationClass],
      excludeFilter: [row.excludeFilter],
      defaultFilter: [row.defaultFilter],
      complyWithFilter: [row.complyWithFilter],
      excludeSort: [row.excludeSort],
      excludeColumnsButton: [row.excludeColumnsButton],
      excludeCopyButton: [row.excludeCopyButton],
      lastUser: [row.lastUser],
      lastModified: [row.lastModified],
      lastAction: [row.lastAction],
      versionNumber: [row.versionNumber],
      function: [row.function]
    });
  }

  saveRow(row: GtmTableRow): void {
    if (this.editingRows[row.id]) {
      const formValue = this.editingRows[row.id].value;
      const tableName = this.selectedOptionControl.value || row.table;
      
      if (row.isNew) {
        // Create new record
        this.gtmService.createRecord(tableName, formValue).subscribe({
          next: (savedRecord) => {
            Object.assign(row, savedRecord);
            row.lastModified = new Date(savedRecord.lastModified);
            row.isEditing = false;
            row.isNew = false;
            delete this.editingRows[row.id];
            this.snackBar.open('Row created successfully', 'Close', { duration: 3000 });
          },
          error: (error) => {
            console.error('Error creating record:', error);
            this.snackBar.open('Error creating record', 'Close', { duration: 3000 });
          }
        });
      } else {
        // Update existing record
        this.gtmService.updateRecord(tableName, row.id, formValue).subscribe({
          next: (updatedRecord) => {
            Object.assign(row, updatedRecord);
            row.lastModified = new Date(updatedRecord.lastModified);
            row.isEditing = false;
            delete this.editingRows[row.id];
            this.snackBar.open('Row updated successfully', 'Close', { duration: 3000 });
          },
          error: (error) => {
            console.error('Error updating record:', error);
            this.snackBar.open('Error updating record', 'Close', { duration: 3000 });
          }
        });
      }
    }
  }

  cancelEdit(row: GtmTableRow): void {
    if (row.isNew) {
      // Remove the new row if cancel is clicked
      const index = this.dataSource.data.indexOf(row);
      if (index > -1) {
        const data = this.dataSource.data;
        data.splice(index, 1);
        this.dataSource.data = [...data]; // Trigger change detection
      }
    } else {
      row.isEditing = false;
    }
    delete this.editingRows[row.id];
  }

  duplicateRow(row: GtmTableRow): void {
    const newRow: GtmTableRow = {
      ...row,
      id: Math.max(...this.dataSource.data.map(r => r.id)) + 1,
      isEditing: true,
      isNew: true
    };
    
    this.dataSource.data = [...this.dataSource.data, newRow];
    
    this.editingRows[newRow.id] = this.fb.group({
      table: [newRow.table],
      defaultColumnOrder: [newRow.defaultColumnOrder],
      validationClass: [newRow.validationClass],
      excludeFilter: [newRow.excludeFilter],
      defaultFilter: [newRow.defaultFilter],
      complyWithFilter: [newRow.complyWithFilter],
      excludeSort: [newRow.excludeSort],
      excludeColumnsButton: [newRow.excludeColumnsButton],
      excludeCopyButton: [newRow.excludeCopyButton],
      lastUser: [newRow.lastUser],
      lastModified: [newRow.lastModified],
      lastAction: ['Duplicated'],
      versionNumber: [newRow.versionNumber],
      function: [newRow.function]
    });
    
    this.snackBar.open('Row duplicated. Edit and save.', 'Close');
  }

  deleteRow(row: GtmTableRow): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Confirm Delete',
        message: `Are you sure you want to delete this row?`
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const tableName = this.selectedOptionControl.value || row.table;
        
        this.gtmService.deleteRecord(tableName, row.id).subscribe({
          next: () => {
            const index = this.dataSource.data.indexOf(row);
            if (index > -1) {
              const data = this.dataSource.data;
              data.splice(index, 1);
              this.dataSource.data = [...data];
              delete this.editingRows[row.id];
              this.snackBar.open('Row deleted successfully', 'Close', { duration: 3000 });
            }
          },
          error: (error) => {
            console.error('Error deleting record:', error);
            this.snackBar.open('Error deleting record', 'Close', { duration: 3000 });
          }
        });
      }
    });
  }

  getEditForm(row: GtmTableRow): FormGroup | null {
    return this.editingRows[row.id] || null;
  }

  onReset(): void {
    this.selectedOptionControl.reset();
    this.showTable = false;
    this.clearData();
    this.editingRows = {};
  }

  // Implement abstract methods from BaseTableDirective
  protected getExportColumns(): string[] {
    return [
      'table',
      'defaultColumnOrder',
      'validationClass',
      'excludeFilter',
      'defaultFilter',
      'complyWithFilter',
      'excludeSort',
      'excludeColumnsButton',
      'excludeCopyButton',
      'lastUser',
      'lastModified',
      'lastAction',
      'versionNumber',
      'function'
    ];
  }

  protected getExportFilenamePrefix(): string {
    const selectedOption = this.selectedOptionControl.value;
    return selectedOption 
      ? `gtm_${selectedOption.replace(/\s+/g, '_').toLowerCase()}`
      : 'gtm';
  }

  protected override getExportTitle(): string {
    return this.selectedOptionControl.value || 'GTM Export';
  }
}
