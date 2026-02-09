import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CallsignSearchService } from '../../../../core/services/callsign-search.service';
import { CallsignSearchResult, CallsignSearchRequest } from '../../../../core/models/callsign-search.models';
import { BreadcrumbItem } from '../../../../shared/components/breadcrumb/breadcrumb.component';

@Component({
  selector: 'app-callsign-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss']
})
export class CallsignSearchComponent implements OnInit {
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
  searching = false;
  results: CallsignSearchResult[] = [];
  displayedColumns: string[] = ['index', 'iata', 'creationTime', 'closedTime', 'conflicts'];

  constructor(
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    private searchService: CallsignSearchService
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  initForm(): void {
    const today = new Date().toISOString().split('T')[0]; // Format: YYYY-MM-DD for HTML date input
    this.searchForm = this.fb.group({
      station: '',
      flightNumber: '',
      tail: '',
      origin: '',
      destination: '',
      dateStart: today,
      dateEnd: today
    });
  }

  onSubmit(): void {
    this.searching = true;
    const request: CallsignSearchRequest = {
      station: this.searchForm.get('station')?.value || undefined,
      flightNumber: this.searchForm.get('flightNumber')?.value || undefined,
      tail: this.searchForm.get('tail')?.value || undefined,
      origin: this.searchForm.get('origin')?.value || undefined,
      destination: this.searchForm.get('destination')?.value || undefined,
      dateStart: this.searchForm.get('dateStart')?.value || undefined,
      dateEnd: this.searchForm.get('dateEnd')?.value || undefined
    };

    this.searchService.search(request).subscribe({
      next: (response) => {
        this.results = response.results;
        if (this.results.length === 0) {
          this.snackBar.open('No conflicts found matching your criteria', 'Close', { duration: 3000 });
        } else {
          this.snackBar.open(`Found ${this.results.length} conflict(s)`, 'Close', { duration: 3000 });
        }
        this.searching = false;
      },
      error: (err) => {
        console.error('Search failed', err);
        this.snackBar.open('Search failed', 'Close', { duration: 3000 });
        this.searching = false;
      }
    });
  }

  onReset(): void {
    this.searchForm.reset();
    this.results = [];
  }

  exportResults(): void {
    if (this.results.length === 0) {
      this.snackBar.open('No results to export', 'Close', { duration: 3000 });
      return;
    }
    // TODO: Implement export functionality
    this.snackBar.open('Export functionality to be implemented', 'Close', { duration: 3000 });
  }

  getConflictDescription(result: CallsignSearchResult): string {
    if (result.conflicts && result.conflicts.length > 0) {
      return result.conflicts.map(c => `${c.parameter} at ${c.station}`).join('; ');
    }
    return 'No conflicts';
  }
}
