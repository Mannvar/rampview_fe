import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { DisplayColumn } from '../../../core/services/display-columns.service';

/**
 * Reusable Display Options Component
 * Provides a standardized UI for configuring display preferences and optional columns
 * across all Alert Query components.
 * 
 * Features:
 * - Station/Aircraft designation preferences
 * - Message/Alert limit configuration
 * - Scrollable 2-column optional columns selection
 * - Select All / Deselect All functionality
 */
@Component({
  selector: 'app-display-options',
  templateUrl: './display-options.component.html',
  styleUrls: ['./display-options.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatIconModule,
    MatCheckboxModule,
    MatButtonModule
  ]
})
export class DisplayOptionsComponent implements OnInit {
  /** Form group containing display option controls */
  @Input() formGroup!: FormGroup;
  
  /** Array of optional columns with checked state */
  @Input() optionalColumns: DisplayColumn[] = [];
  
  /** Label for the limit field (e.g., "Message Limit" or "Alert Limit") */
  @Input() limitLabel: string = 'Message Limit';
  
  /** Show/hide Station Designation field */
  @Input() showStationDesignation: boolean = true;
  
  /** Show/hide Aircraft Designation field */
  @Input() showAircraftDesignation: boolean = true;
  
  /** Show/hide Limit field */
  @Input() showLimit: boolean = true;
  
  /** Whether the optional columns section is collapsed */
  @Input() collapsed: boolean = false;
  
  /** Event emitted when collapsed state changes */
  @Output() collapsedChange = new EventEmitter<boolean>();
  
  /** Event emitted when a column checkbox is toggled */
  @Output() columnToggled = new EventEmitter<DisplayColumn>();
  
  /** Event emitted when Select All is clicked */
  @Output() selectAllClicked = new EventEmitter<void>();
  
  /** Event emitted when Deselect All is clicked */
  @Output() deselectAllClicked = new EventEmitter<void>();

  ngOnInit(): void {
    if (!this.formGroup) {
      throw new Error('DisplayOptionsComponent: formGroup input is required');
    }
  }

  /**
   * Handle column checkbox toggle
   */
  onColumnToggle(column: DisplayColumn): void {
    this.columnToggled.emit(column);
  }

  /**
   * Handle Select All button click
   */
  onSelectAll(): void {
    this.selectAllClicked.emit();
  }

  /**
   * Handle Deselect All button click
   */
  onDeselectAll(): void {
    this.deselectAllClicked.emit();
  }

  /**
   * Toggle collapsed state
   */
  toggleCollapsed(): void {
    this.collapsedChange.emit(!this.collapsed);
  }
}
