import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonComponent } from '../button/button.component';

/**
 * SelectionSummary displays selection state and provides bulk actions
 * 
 * Features:
 * - Shows "X of Y selected" count
 * - Unsaved changes indicator
 * - Bulk action buttons (select all, clear, save, cancel)
 * - Configurable action visibility
 * 
 * @example
 * <app-selection-summary
 *   [selectedCount]="selectedItems.length"
 *   [totalCount]="allItems.length"
 *   [hasChanges]="isDirty"
 *   [showSelectAll]="true"
 *   (selectAll)="onSelectAll()"
 *   (clearSelection)="onClear()"
 *   (save)="onSave()"
 *   (cancel)="onCancel()">
 * </app-selection-summary>
 */
@Component({
  selector: 'app-selection-summary',
  standalone: true,
  imports: [CommonModule, ButtonComponent],
  templateUrl: './selection-summary.component.html',
  styleUrls: ['./selection-summary.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SelectionSummaryComponent {
  /** Number of currently selected items */
  @Input() selectedCount = 0;

  /** Total number of selectable items */
  @Input() totalCount = 0;

  /** Whether there are unsaved changes */
  @Input() hasChanges = false;

  /** Show "Select All" button */
  @Input() showSelectAll = true;

  /** Show "Clear Selection" button */
  @Input() showClear = true;

  /** Show "Save" button (for unsaved changes) */
  @Input() showSave = true;

  /** Show "Cancel" button (for unsaved changes) */
  @Input() showCancel = true;

  /** Save button label */
  @Input() saveLabel = 'Save Changes';

  /** Cancel button label */
  @Input() cancelLabel = 'Cancel';

  /** Select all button label */
  @Input() selectAllLabel = 'Select All';

  /** Clear selection button label */
  @Input() clearLabel = 'Clear Selection';

  /** Disable all actions */
  @Input() disabled = false;

  /** Loading state (shows spinner on save button) */
  @Input() loading = false;

  /** Emitted when "Select All" is clicked */
  @Output() selectAll = new EventEmitter<void>();

  /** Emitted when "Clear Selection" is clicked */
  @Output() clearSelection = new EventEmitter<void>();

  /** Emitted when "Save" is clicked */
  @Output() save = new EventEmitter<void>();

  /** Emitted when "Cancel" is clicked */
  @Output() cancel = new EventEmitter<void>();

  get hasSelection(): boolean {
    return this.selectedCount > 0;
  }

  get allSelected(): boolean {
    return this.selectedCount === this.totalCount && this.totalCount > 0;
  }

  get selectionText(): string {
    if (this.allSelected) {
      return `All ${this.totalCount} selected`;
    }
    return `${this.selectedCount} of ${this.totalCount} selected`;
  }

  onSelectAll(): void {
    if (!this.disabled && !this.allSelected) {
      this.selectAll.emit();
    }
  }

  onClearSelection(): void {
    if (!this.disabled && this.hasSelection) {
      this.clearSelection.emit();
    }
  }

  onSave(): void {
    if (!this.disabled && !this.loading) {
      this.save.emit();
    }
  }

  onCancel(): void {
    if (!this.disabled && !this.loading) {
      this.cancel.emit();
    }
  }
}
