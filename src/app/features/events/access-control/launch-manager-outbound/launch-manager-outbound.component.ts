import { Component, OnInit, ViewChild, AfterViewInit, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';

import { BreadcrumbItem } from '../../../../shared/components/breadcrumb/breadcrumb.component';
interface AccessControlRecord {
  timestamp: string;
  user: string;
  action: string;
  resource: string;
  status: string;
}

@Component({
  selector: 'app-launch-manager-outbound-access',
  templateUrl: './launch-manager-outbound.component.html',
  styleUrls: ['./launch-manager-outbound.component.scss']
})
export class LaunchManagerOutboundAccessComponent implements OnInit, AfterViewInit {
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


  searchForm!: FormGroup;
  loading = false;
  resultsSubmitted = false;
  dataSource = new MatTableDataSource<AccessControlRecord>([]);
  displayedColumns: string[] = ['timestamp', 'user', 'action', 'resource', 'status'];

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(
    private fb: FormBuilder,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.searchForm = this.fb.group({
      searchCriteria: ['']
    });
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  onSearch(): void {
    this.loading = true;
    this.resultsSubmitted = true;
    // Mock data for demonstration
    this.dataSource.data = [
      { timestamp: new Date().toISOString(), user: 'Admin', action: 'View', resource: 'Launch Manager Outbound', status: 'Allowed' },
      { timestamp: new Date().toISOString(), user: 'User1', action: 'Edit', resource: 'Launch Manager Outbound', status: 'Denied' }
    ];
    this.snackBar.open('Search complete - Implementation pending', 'Close', { duration: 3000 });
    setTimeout(() => this.loading = false, 1000);
  }

  onReset(): void {
    this.searchForm.reset();
    this.resultsSubmitted = false;
    this.dataSource.data = [];
  }

  exportData(format: string): void {
    this.snackBar.open(`Export as ${format.toUpperCase()} - Implementation pending`, 'Close', { duration: 3000 });
  }
}
