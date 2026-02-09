import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'text' | 'icon';
export type ButtonSize = 'sm' | 'md' | 'lg';

/**
 * Reusable Button component following RampView design system
 * 
 * @example
 * <app-button variant="primary" size="md" [loading]="isLoading" (clicked)="onSave()">
 *   <mat-icon leading>save</mat-icon>
 *   Save Changes
 * </app-button>
 */
@Component({
  selector: 'app-button',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './button.component.html',
  styleUrls: ['./button.component.scss']
})
export class ButtonComponent {
  /** Button style variant */
  @Input() variant: ButtonVariant = 'primary';
  
  /** Button size */
  @Input() size: ButtonSize = 'md';
  
  /** Disabled state */
  @Input() disabled = false;
  
  /** Loading state (shows spinner, disables interaction) */
  @Input() loading = false;
  
  /** Full width button */
  @Input() fullWidth = false;
  
  /** Button type attribute */
  @Input() type: 'button' | 'submit' | 'reset' = 'button';
  
  /** ARIA label for accessibility */
  @Input() ariaLabel?: string;
  
  /** Click event */
  @Output() clicked = new EventEmitter<MouseEvent>();
  
  get isDisabled(): boolean {
    return this.disabled || this.loading;
  }
  
  get hostClasses(): string[] {
    return [
      `btn-${this.variant}`,
      `btn-${this.size}`,
      this.fullWidth ? 'btn-full-width' : '',
      this.loading ? 'btn-loading' : ''
    ].filter(Boolean);
  }
  
  onClick(event: MouseEvent): void {
    if (!this.isDisabled) {
      this.clicked.emit(event);
    }
  }
}
