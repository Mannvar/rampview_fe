import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatIconModule } from '@angular/material/icon';

/**
 * Reusable Date-Time Range Component
 * Provides a standardized UI for selecting date and time ranges
 * with From Date/Time and To Date/Time fields.
 * 
 * Features:
 * - From Date and Time fields
 * - To Date and Time fields
 * - Fixed width of 150px per field
 * - Integrated with parent FormGroup
 */
@Component({
  selector: 'app-date-time-range',
  templateUrl: './date-time-range.component.html',
  styleUrls: ['./date-time-range.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatIconModule
  ]
})
export class DateTimeRangeComponent {
  /** Form group containing date/time controls */
  @Input() formGroup!: FormGroup;
  
  /** Control names for the date/time fields */
  @Input() fromDateControl: string = 'fromDate';
  @Input() fromTimeControl: string = 'fromTime';
  @Input() toDateControl: string = 'toDate';
  @Input() toTimeControl: string = 'toTime';
  
  /** Whether the fields are required */
  @Input() required: boolean = true;
}
