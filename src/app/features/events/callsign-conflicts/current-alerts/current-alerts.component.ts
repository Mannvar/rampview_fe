import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CallsignSearchService } from 'src/app/core/services/callsign-search.service';
import { Subject, interval } from 'rxjs';
import { takeUntil, switchMap, startWith } from 'rxjs/operators';

import { BreadcrumbItem } from '../../../../shared/components/breadcrumb/breadcrumb.component';
@Component({
  selector: 'app-callsign-current-alerts',
  templateUrl: './current-alerts.component.html',
  styleUrls: ['./current-alerts.component.scss']
})
export class CallsignCurrentAlertsComponent implements OnInit, OnDestroy {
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


  loading = false;
  searching = false;
  alerts: any[] = [];
  filteredAlerts: any[] = [];
  allAlerts: any[] = [];
  searchControl = new FormControl('');
  displayedColumns: string[] = ['index', 'iata', 'creationTime', 'conflict'];
  private destroy$ = new Subject<void>();
  private refreshInterval = 30000; // Refresh every 30 seconds

  constructor(
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    private callsignSearchService: CallsignSearchService
  ) {}

  ngOnInit(): void {
    this.loadCurrentAlerts();
    // Listen for search input changes
    this.searchControl.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.filterAlerts();
    });
    // Set up auto-refresh every 30 seconds
    interval(this.refreshInterval)
      .pipe(
        startWith(0),
        switchMap(() => this.callsignSearchService.search({})),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: (response) => {
          this.allAlerts = response.results || [];
          this.filterAlerts();
        },
        error: () => {
          this.snackBar.open('Error loading current alerts', 'Close', { duration: 3000 });
        }
      });
  }

  loadCurrentAlerts(): void {
    this.searching = true;
    this.callsignSearchService.search({}).subscribe({
      next: (response) => {
        this.allAlerts = response.results || [];
        this.filterAlerts();
        this.searching = false;
      },
      error: () => {
        this.snackBar.open('Error loading current alerts', 'Close', { duration: 3000 });
        this.searching = false;
      }
    });
  }

  filterAlerts(): void {
    const searchTerm = (this.searchControl.value || '').toLowerCase();
    if (!searchTerm.trim()) {
      this.filteredAlerts = this.allAlerts;
      return;
    }

    this.filteredAlerts = this.allAlerts.filter(alert => {
      const iataMatch = alert.iata.toLowerCase().includes(searchTerm);
      const timeMatch = alert.creationTime.toLowerCase().includes(searchTerm);
      const conflictMatch = alert.conflicts?.some((conflict: any) =>
        conflict.parameter.toLowerCase().includes(searchTerm) ||
        conflict.station.toLowerCase().includes(searchTerm) ||
        conflict.details?.some((detail: any) =>
          detail.flight.toLowerCase().includes(searchTerm) ||
          detail.tail.toLowerCase().includes(searchTerm) ||
          detail.origDest.toLowerCase().includes(searchTerm)
        )
      );
      return iataMatch || timeMatch || conflictMatch;
    });
  }

  exportAlerts(): void {
    if (this.filteredAlerts.length === 0) {
      this.snackBar.open('No alerts to export', 'Close', { duration: 2000 });
      return;
    }
    this.snackBar.open('Export functionality to be implemented', 'Close', { duration: 2000 });
  }

  clearSearch(): void {
    this.searchControl.reset();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
