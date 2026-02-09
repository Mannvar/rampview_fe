import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable, of } from 'rxjs';

/**
 * Dialog Service
 * 
 * Provides consistent dialog UX across the application.
 * Replaces native alert/confirm with Material dialogs.
 * 
 * NOTE: Full Material Dialog implementation pending - currently uses native dialogs as fallback.
 * 
 * @example
 * this.dialog.confirm('Delete User', 'Are you sure?').subscribe(result => {
 *   if (result) {
 *     // User confirmed
 *   }
 * });
 */
@Injectable({
  providedIn: 'root'
})
export class DialogService {
  constructor(private matDialog: MatDialog) {}

  confirm(title: string, message: string): Observable<boolean> {
    return of(window.confirm(`${title}\n\n${message}`));
  }

  confirmDestruct(title: string, message: string): Observable<boolean> {
    return of(window.confirm(`⚠ ${title}\n\n${message}`));
  }

  alert(title: string, message: string): Observable<boolean> {
    window.alert(`${title}\n\n${message}`);
    return of(true);
  }

  success(title: string, message: string): Observable<boolean> {
    window.alert(`✓ ${title}\n\n${message}`);
    return of(true);
  }

  error(title: string, message: string): Observable<boolean> {
    window.alert(`✗ ${title}\n\n${message}`);
    return of(true);
  }

  warning(title: string, message: string): Observable<boolean> {
    window.alert(`⚠ ${title}\n\n${message}`);
    return of(true);
  }

  closeAll(): void {
    this.matDialog.closeAll();
  }
}
