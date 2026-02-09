import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { ConfirmationDialogComponent, ConfirmationDialogData } from '../components/confirmation-dialog/confirmation-dialog.component';

@Injectable({
  providedIn: 'root'
})
export class ConfirmationDialogService {
  constructor(private dialog: MatDialog) {}

  /**
   * Opens a confirmation dialog and returns an observable that emits true if confirmed, false if cancelled
   * @param data Dialog data including title, message, and optional button texts
   * @returns Observable<boolean> - true if confirmed, false if cancelled
   */
  confirm(data: ConfirmationDialogData): Observable<boolean> {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data,
      disableClose: false,
      autoFocus: true
    });

    return dialogRef.afterClosed();
  }

  /**
   * Convenience method for simple confirmation dialogs
   * @param message The confirmation message to display
   * @param title Optional title (defaults to 'Confirm')
   * @returns Observable<boolean>
   */
  confirmSimple(message: string, title: string = 'Confirm'): Observable<boolean> {
    return this.confirm({
      title,
      message
    });
  }

  /**
   * Convenience method for delete confirmation dialogs
   * @param itemName Name of the item being deleted
   * @returns Observable<boolean>
   */
  confirmDelete(itemName: string): Observable<boolean> {
    return this.confirm({
      title: 'Confirm Delete',
      message: `Are you sure you want to delete ${itemName}? This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel'
    });
  }
}
