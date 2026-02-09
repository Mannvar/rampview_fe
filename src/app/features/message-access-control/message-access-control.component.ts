import { Component, OnInit, ViewChild, AfterViewInit, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import { Observable, of } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { FilterConfig } from '../../shared/components/filter-bar/filter-bar.component';
import { DialogService } from '../../shared/services/dialog.service';

import { BreadcrumbItem } from '../../shared/components/breadcrumb/breadcrumb.component';
// Local interfaces for bulk actions
interface BulkAction {
  label: string;
  icon: string;
  color?: 'primary' | 'accent' | 'warn';
  handler: () => void;
}

export interface Organization {
  code: string;
  name: string;
}

export interface Category {
  id: string;
  name: string;
  group: string;
}

export interface AccessItem {
  id: string;
  code: string;
  description: string;
  subCategory?: string;
  iconUrl?: string;
  hasAccess: boolean;
}

@Component({
  selector: 'app-message-access-control',
  templateUrl: './message-access-control.component.html',
  styleUrls: ['./message-access-control.component.scss']
})
export class MessageAccessControlComponent implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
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

  // Dropdowns
  organizationControl = new FormControl('');
  categoryControl = new FormControl('');
  filteredOrganizations!: Observable<Organization[]>;
  
  // Search and filter
  searchText = '';
  subCategoryFilter = 'all';
  statusFilter = 'all';
  
  // Data
  organizations: Organization[] = [];
  categories: Category[] = [];
  groupedCategories: { group: string; categories: Category[] }[] = [];
  items: AccessItem[] = [];
  filteredItems: AccessItem[] = [];
  pagedItems: AccessItem[] = [];
  dataSource = new MatTableDataSource<AccessItem>([]);
  displayedColumns: string[] = ['hasAccess', 'code', 'description', 'subCategory', 'actions'];
  
  // Pagination
  pageSize = 50;
  pageIndex = 0;
  pageSizeOptions = [25, 50, 100, 200];
  
  // Selection tracking
  selectedCount = 0;
  totalCount = 0;
  hasUnsavedChanges = false;
  originalAccessState: Map<string, boolean> = new Map();

  // Component configurations
  filterConfig: FilterConfig[] = [];

  constructor(
    private fb: FormBuilder,
    private dialogService: DialogService
  ) {}

  ngOnInit(): void {
    this.searchForm = this.fb.group({
      organization: [''],
      category: ['']
    });

    this.initializeOrganizations();
    this.initializeCategories();
    this.groupedCategories = this.computeGroupedCategories();
    this.initializeFilterConfig();
    
    // Setup autocomplete for organization dropdown
    this.filteredOrganizations = this.organizationControl.valueChanges.pipe(
      startWith(''),
      map(value => this._filterOrganizations(value || ''))
    );
  }

  ngAfterViewInit(): void {
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
    }
  }

  onPageChange(event: any): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.updatePagedData();
  }

  updatePagedData(): void {
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.pagedItems = this.filteredItems.slice(startIndex, endIndex);
    this.dataSource.data = this.pagedItems;
  }

  initializeFilterConfig(): void {
    this.filterConfig = [
      {
        type: 'text',
        key: 'search',
        label: 'Search Items',
        placeholder: 'Search by code or description...'
      },
      {
        type: 'select',
        key: 'subCategory',
        label: 'Sub-Category',
        options: [
          { value: 'all', label: 'All Sub-Categories' },
          { value: 'Aircraft', label: 'Aircraft' },
          { value: 'Flight', label: 'Flight' },
          { value: 'Station', label: 'Station' }
        ]
      },
      {
        type: 'select',
        key: 'status',
        label: 'Access Status',
        options: [
          { value: 'all', label: 'All Items' },
          { value: 'selected', label: 'Has Access' },
          { value: 'unselected', label: 'No Access' }
        ]
      }
    ];
  }

  toggleItemAccess(item: AccessItem): void {
    item.hasAccess = !item.hasAccess;
    this.updateSelectedCount();
    this.hasUnsavedChanges = true;
    this.updatePagedData();
  }

  initializeOrganizations(): void {
    // 27 organizations from MAC design
    this.organizations = [
      { code: 'AGFS', name: 'AGFS - AGFS Ramp Ops' },
      { code: 'AODE', name: 'AODE - AOD Engineering' },
      { code: 'AODSA', name: 'AODSA - AOD Safety and Airworthiness' },
      { code: 'ATC', name: 'ATC - Air Traffic Control' },
      { code: 'Adm', name: 'Adm - Administration' },
      { code: 'CRS', name: 'CRS - Customer Relations Service' },
      { code: 'Cust', name: 'Cust - Customer Service' },
      { code: 'EngConf', name: 'EngConf - Engineering Configuration' },
      { code: 'FA', name: 'FA - Flight Attendant' },
      { code: 'FO', name: 'FO - Flight Operations' },
      { code: 'FOC', name: 'FOC - Flight Operations Center' },
      { code: 'FOQA', name: 'FOQA - Flight Operations Quality Assurance' },
      { code: 'FleetQA', name: 'FleetQA - Fleet Quality Assurance' },
      { code: 'Fuels', name: 'Fuels - Fuel Operations' },
      { code: 'GSE', name: 'GSE - Ground Support Equipment' },
      { code: 'ISS', name: 'ISS - IT Support Services' },
      { code: 'Mx', name: 'Mx - Maintenance' },
      { code: 'OpsSys', name: 'OpsSys - Operations Systems' },
      { code: 'PTG', name: 'PTG - Performance Technical Group' },
      { code: 'Plt', name: 'Plt - Pilot' },
      { code: 'Ramp', name: 'Ramp - Ramp Services' },
      { code: 'Safety', name: 'Safety - Safety Department' },
      { code: 'SchedOps', name: 'SchedOps - Scheduled Operations' },
      { code: 'StMgr', name: 'StMgr - Station Manager' },
      { code: 'StnOps', name: 'StnOps - Station Operations' },
      { code: 'TrainDev', name: 'TrainDev - Training & Development' },
      { code: 'WxOps', name: 'WxOps - Weather Operations' }
    ];
  }

  initializeCategories(): void {
    // 13 categories from MAC design
    this.categories = [
      { id: 'acars', name: 'ACARS Message Access Control', group: 'Message Access Control' },
      { id: 'switched', name: 'Switched Message Access Control', group: 'Message Access Control' },
      { id: 'flight', name: 'Flight Message Access Control', group: 'Message Access Control' },
      { id: 'weather', name: 'Weather Message Access Control', group: 'Message Access Control' },
      { id: 'focus', name: 'FOCUS Message Access Control', group: 'Message Access Control' },
      { id: 'alerts', name: 'Alerts Access Control', group: 'Alert & Activity Control' },
      { id: 'activities', name: 'Activities Access Control', group: 'Alert & Activity Control' },
      { id: 'exceptions', name: 'Exceptions Access Control', group: 'Alert & Activity Control' },
      { id: 'fleet-mgr', name: 'Fleet Manager Column Access Control', group: 'Manager Column Control' },
      { id: 'station-mgr', name: 'Station Manager Column Access Control', group: 'Manager Column Control' },
      { id: 'launch-inbound', name: 'Launch Manager Inbound Column Access Control', group: 'Manager Column Control' },
      { id: 'launch-outbound', name: 'Launch Manager Outbound Column Access Control', group: 'Manager Column Control' },
      { id: 'launch-other', name: 'Launch Manager Other Column Access Control', group: 'Manager Column Control' }
    ];
  }

  private _filterOrganizations(value: string): Organization[] {
    const filterValue = value.toLowerCase();
    return this.organizations.filter(org =>
      org.code.toLowerCase().includes(filterValue) ||
      org.name.toLowerCase().includes(filterValue)
    );
  }

  private computeGroupedCategories(): { group: string; categories: Category[] }[] {
    const grouped = new Map<string, Category[]>();
    this.categories.forEach(cat => {
      const group = cat.group;
      if (!grouped.has(group)) {
        grouped.set(group, []);
      }
      grouped.get(group)!.push(cat);
    });
    return Array.from(grouped.entries()).map(([group, categories]) => ({ group, categories }));
  }

  onSubmit(): void {
    const org = this.organizationControl.value;
    const cat = this.categoryControl.value;
    
    if (!org || !cat) {
      return;
    }

    this.loading = true;
    this.resultsSubmitted = false;

    // Simulate loading items for the selected org/category
    setTimeout(() => {
      this.loadMockItems();
      this.filterItems();
      this.resultsSubmitted = true;
      this.loading = false;
    }, 500);
  }

  loadMockItems(): void {
    // Mock data - in real implementation, fetch from API based on org/category
    const mockItems: AccessItem[] = [];
    for (let i = 1; i <= 360; i++) {
      mockItems.push({
        id: `item-${i}`,
        code: `CODE${i.toString().padStart(3, '0')}`,
        description: `Access Item ${i} Description`,
        subCategory: i % 3 === 0 ? 'Aircraft' : i % 3 === 1 ? 'Flight' : 'Station',
        hasAccess: Math.random() > 0.5
      });
    }
    this.items = mockItems;
    this.totalCount = this.items.length;
    this.updateSelectedCount();
    
    // Store original access state
    this.originalAccessState.clear();
    this.items.forEach(item => {
      this.originalAccessState.set(item.id, item.hasAccess);
    });
    this.hasUnsavedChanges = false;
  }

  filterItems(): void {
    let filtered = [...this.items];
    
    // Apply search filter
    if (this.searchText) {
      const search = this.searchText.toLowerCase();
      filtered = filtered.filter(item =>
        item.code.toLowerCase().includes(search) ||
        item.description.toLowerCase().includes(search)
      );
    }
    
    // Apply sub-category filter
    if (this.subCategoryFilter !== 'all') {
      filtered = filtered.filter(item => item.subCategory === this.subCategoryFilter);
    }
    
    // Apply status filter
    if (this.statusFilter === 'selected') {
      filtered = filtered.filter(item => item.hasAccess);
    } else if (this.statusFilter === 'unselected') {
      filtered = filtered.filter(item => !item.hasAccess);
    }
    
    this.filteredItems = filtered;
    
    // Reset to first page when data changes
    this.pageIndex = 0;
    if (this.paginator) {
      this.paginator.firstPage();
    }
    
    this.updatePagedData();
  }

  onFilterChange(filters: Record<string, any>): void {
    // Update filter values
    this.searchText = filters['search'] || '';
    this.subCategoryFilter = filters['subCategory'] || 'all';
    this.statusFilter = filters['status'] || 'all';
    
    // Apply filters
    this.filterItems();
  }

  grantAccessToAll(): void {
    this.dialogService.confirm(
      'Grant Access to All',
      `Grant access to all ${this.filteredItems.length} items?`
    ).subscribe(confirmed => {
      if (confirmed) {
        this.filteredItems.forEach((item: AccessItem) => item.hasAccess = true);
        this.updateSelectedCount();
        this.hasUnsavedChanges = true;
        this.updatePagedData();
      }
    });
  }

  revokeAccessFromAll(): void {
    this.dialogService.confirmDestruct(
      'Revoke Access from All',
      `Revoke access from all ${this.filteredItems.length} items?`
    ).subscribe(confirmed => {
      if (confirmed) {
        this.filteredItems.forEach((item: AccessItem) => item.hasAccess = false);
        this.updateSelectedCount();
        this.hasUnsavedChanges = true;
        this.updatePagedData();
      }
    });
  }

  onSearchChange(): void {
    // Deprecated - now handled by FilterBar
    this.filterItems();
  }

  selectAll(): void {
    // Deprecated - use grantAccessToAll instead
    this.grantAccessToAll();
  }

  clearAll(): void {
    // Deprecated - use revokeAccessFromAll instead
    this.revokeAccessFromAll();
  }

  onItemToggle(item: AccessItem): void {
    // Note: Now handled via DataTable cell click
    item.hasAccess = !item.hasAccess;
    this.updateSelectedCount();
    this.hasUnsavedChanges = true;
  }

  updateSelectedCount(): void {
    this.selectedCount = this.items.filter(item => item.hasAccess).length;
  }

  onResetSelection(): void {
    this.dialogService.confirm(
      'Reset Selection',
      'This will restore the original access settings. Continue?'
    ).subscribe(confirmed => {
      if (confirmed) {
        // Restore original access state for all items
        this.items.forEach(item => {
          const originalState = this.originalAccessState.get(item.id);
          if (originalState !== undefined) {
            item.hasAccess = originalState;
          }
        });
        this.updateSelectedCount();
        this.hasUnsavedChanges = false;
      }
    });
  }

  onReset(): void {
    this.organizationControl.reset();
    this.categoryControl.reset();
    this.searchText = '';
    this.subCategoryFilter = 'all';
    this.statusFilter = 'all';
    this.resultsSubmitted = false;
    this.items = [];
    this.filteredItems = [];
    this.pagedItems = [];
    this.dataSource.data = [];
    this.hasUnsavedChanges = false;
  }

  onSave(): void {
    this.loading = true;
    // Simulate save operation
    setTimeout(() => {
      this.loading = false;
      this.hasUnsavedChanges = false;
      this.dialogService.success(
        'Saved Successfully',
        'Access control settings have been saved.'
      ).subscribe();
    }, 1000);
  }

  onCancel(): void {
    if (this.hasUnsavedChanges) {
      this.dialogService.confirm(
        'Unsaved Changes',
        'You have unsaved changes. Are you sure you want to cancel?'
      ).subscribe(confirmed => {
        if (confirmed) {
          this.onReset();
        }
      });
    } else {
      this.onReset();
    }
  }

  displayOrganization = (code: string): string => {
    if (!code) return '';
    const org = this.organizations?.find(o => o.code === code);
    return org ? `${org.code} - ${org.name.split(' - ')[1]}` : code;
  };

  exportData(format: string = 'csv'): void {
    const org = this.organizationControl.value;
    const cat = this.categoryControl.value;
    const data = this.filteredItems.map((item: AccessItem) => ({
      code: item.code,
      description: item.description,
      subCategory: item.subCategory,
      hasAccess: item.hasAccess
    }));
    
    let blob: Blob;
    let fileExtension: string;
    let mimeType: string;

    switch (format) {
      case 'excel':
        // For now, use CSV format for Excel (can be enhanced with a library like xlsx)
        const csvContent = [
          ['Code', 'Description', 'Sub-Category', 'Access'],
          ...data.map((row: any) => [row.code, row.description, row.subCategory || '', row.hasAccess ? 'Yes' : 'No'])
        ].map(row => row.join(',')).join('\n');
        blob = new Blob([csvContent], { type: 'application/vnd.ms-excel' });
        fileExtension = 'csv';
        break;
      
      case 'pdf':
        // For now, use CSV format for PDF (can be enhanced with a library like jspdf)
        const pdfContent = [
          ['Code', 'Description', 'Sub-Category', 'Access'],
          ...data.map((row: any) => [row.code, row.description, row.subCategory || '', row.hasAccess ? 'Yes' : 'No'])
        ].map(row => row.join(',')).join('\n');
        blob = new Blob([pdfContent], { type: 'text/plain' });
        fileExtension = 'txt';
        break;
      
      case 'csv':
      default:
        const csv = [
          ['Code', 'Description', 'Sub-Category', 'Access'],
          ...data.map((row: any) => [row.code, row.description, row.subCategory || '', row.hasAccess ? 'Yes' : 'No'])
        ].map(row => row.join(',')).join('\n');
        blob = new Blob([csv], { type: 'text/csv' });
        fileExtension = 'csv';
        break;
    }
    
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `access-control-${org}-${cat}-${new Date().toISOString().split('T')[0]}.${fileExtension}`;
    link.click();
    window.URL.revokeObjectURL(url);
  }
}
