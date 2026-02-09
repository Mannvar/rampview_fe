import { Component, Inject, ChangeDetectionStrategy, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { A11yModule, FocusTrap, FocusTrapFactory } from '@angular/cdk/a11y';
import { ButtonComponent } from '../button/button.component';

export interface DialogButton {
  label: string;
  value: any;
  color?: 'primary' | 'accent' | 'warn';
  variant?: 'primary' | 'secondary' | 'outline' | 'text';
}

export interface ConfirmDialogData {
  title: string;
  message: string;
  buttons: DialogButton[];
  icon?: string;
  iconColor?: string;
}

/**
 * Reusable confirmation dialog component
 * Used internally by DialogService - prefer using DialogService over direct instantiation
 */
@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatIconModule,
    A11yModule,
    ButtonComponent
  ],
  templateUrl: './confirm-dialog.component.html',
  styleUrls: ['./confirm-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ConfirmDialogComponent implements AfterViewInit {
  @ViewChild('dialogContent') dialogContent!: ElementRef;
  private focusTrap?: FocusTrap;

  constructor(
    public dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData,
    private focusTrapFactory: FocusTrapFactory
  ) {}

  ngAfterViewInit(): void {
    // Create and activate focus trap for keyboard accessibility
    if (this.dialogContent) {
      this.focusTrap = this.focusTrapFactory.create(this.dialogContent.nativeElement);
      this.focusTrap.focusInitialElementWhenReady();
    }
  }

  onButtonClick(value: any): void {
    if (this.focusTrap) {
      this.focusTrap.destroy();
    }
    this.dialogRef.close(value);
  }

  onCancel(): void {
    if (this.focusTrap) {
      this.focusTrap.destroy();
    }
    this.dialogRef.close(false);
  }
}
