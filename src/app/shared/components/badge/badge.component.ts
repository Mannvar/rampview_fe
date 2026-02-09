import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

export type BadgeVariant = 'success' | 'warning' | 'error' | 'info' | 'neutral';
export type BadgeSize = 'sm' | 'md' | 'lg';

/**
 * Badge component for displaying status, categories, or labels
 * 
 * @example
 * <app-badge variant="success">Active</app-badge>
 * <app-badge variant="warning" [removable]="true" (removed)="onRemove()">Pending</app-badge>
 */
@Component({
  selector: 'app-badge',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './badge.component.html',
  styleUrls: ['./badge.component.scss']
})
export class BadgeComponent {
  /** Badge color variant */
  @Input() variant: BadgeVariant = 'neutral';
  
  /** Badge size */
  @Input() size: BadgeSize = 'md';
  
  /** Show remove button */
  @Input() removable = false;
  
  /** Rounded pill style */
  @Input() pill = false;
  
  /** Remove event */
  @Output() removed = new EventEmitter<void>();
  
  get hostClasses(): string[] {
    return [
      `badge-${this.variant}`,
      `badge-${this.size}`,
      this.pill ? 'badge-pill' : '',
      this.removable ? 'badge-removable' : ''
    ].filter(Boolean);
  }
  
  onRemove(event: Event): void {
    event.stopPropagation();
    this.removed.emit();
  }
}
