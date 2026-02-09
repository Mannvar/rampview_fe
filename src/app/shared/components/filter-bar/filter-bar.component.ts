import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { ButtonComponent } from '../button/button.component';

export interface FilterConfig {
  key: string;
  label: string;
  type: 'text' | 'select' | 'daterange' | 'checkbox';
  placeholder?: string;
  options?: { value: any; label: string }[];
  initialValue?: any;
}

/**
 * Reusable FilterBar component for search and filter controls
 * 
 * @example
 * <app-filter-bar
 *   [filters]="filterConfig"
 *   [showClearAll]="true"
 *   (filtersChanged)="onFiltersChange($event)"
 *   (cleared)="onClear()">
 *   <div filter-bar-actions>
 *     <app-button (clicked)="onExport()">Export</app-button>
 *   </div>
 * </app-filter-bar>
 */
@Component({
  selector: 'app-filter-bar',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatIconModule,
    MatButtonModule,
    MatCheckboxModule,
    ButtonComponent
  ],
  templateUrl: './filter-bar.component.html',
  styleUrls: ['./filter-bar.component.scss']
})
export class FilterBarComponent implements OnInit {
  /** Filter configuration array */
  @Input() filters: FilterConfig[] = [];
  
  /** Show clear all button */
  @Input() showClearAll = true;
  
  /** Debounce time for text inputs (ms) */
  @Input() debounceTime = 300;
  
  /** Filters changed event */
  @Output() filtersChanged = new EventEmitter<{ [key: string]: any }>();
  
  /** Clear all event */
  @Output() cleared = new EventEmitter<void>();
  
  filterForm!: FormGroup;
  
  constructor(private fb: FormBuilder) {}
  
  ngOnInit(): void {
    this.initializeForm();
    this.subscribeToChanges();
  }
  
  private initializeForm(): void {
    const formConfig: { [key: string]: any } = {};
    
    this.filters.forEach(filter => {
      formConfig[filter.key] = [filter.initialValue || this.getDefaultValue(filter.type)];
    });
    
    this.filterForm = this.fb.group(formConfig);
  }
  
  private getDefaultValue(type: string): any {
    switch (type) {
      case 'checkbox':
        return false;
      case 'select':
        return '';
      case 'daterange':
        return { start: null, end: null };
      default:
        return '';
    }
  }
  
  private subscribeToChanges(): void {
    this.filterForm.valueChanges
      .pipe(
        debounceTime(this.debounceTime),
        distinctUntilChanged()
      )
      .subscribe(values => {
        this.filtersChanged.emit(values);
      });
  }
  
  onClearAll(): void {
    this.filters.forEach(filter => {
      this.filterForm.patchValue({
        [filter.key]: this.getDefaultValue(filter.type)
      });
    });
    this.cleared.emit();
  }
  
  hasActiveFilters(): boolean {
    return this.filters.some(filter => {
      const value = this.filterForm.get(filter.key)?.value;
      const defaultValue = this.getDefaultValue(filter.type);
      return value !== defaultValue && value !== '' && value !== null;
    });
  }
}
