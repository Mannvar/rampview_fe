import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';

export interface PriorityOption {
  value: string;
  label: string;
  checked: boolean;
}

@Component({
  selector: 'app-priority-filter',
  standalone: true,
  imports: [CommonModule, MatSelectModule, MatFormFieldModule, MatIconModule],
  templateUrl: './priority-filter.component.html',
  styleUrls: ['./priority-filter.component.scss']
})
export class PriorityFilterComponent {
  @Input() priorities: PriorityOption[] = [];
  @Input() label: string = 'Priority';
  @Input() required: boolean = true;
  
  @Output() priorityToggled = new EventEmitter<PriorityOption>();

  get selectedValues(): string[] {
    return this.priorities.filter(p => p.checked).map(p => p.value);
  }

  get selectedCount(): number {
    return this.priorities.filter(p => p.checked).length;
  }

  get allSelected(): boolean {
    return this.priorities.every(p => p.checked);
  }

  onSelectionChange(selectedValues: string[]): void {
    // Update checked state for all priorities
    this.priorities.forEach(priority => {
      const wasChecked = priority.checked;
      priority.checked = selectedValues.includes(priority.value);
      
      // Emit event if state changed
      if (wasChecked !== priority.checked) {
        this.priorityToggled.emit(priority);
      }
    });
  }
}
