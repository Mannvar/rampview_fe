/**
 * Table Sort Service
 * 
 * Centralized service for managing global table sorting state
 * Supports server-side sorting with state persistence
 */

import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface SortState {
  active: string;
  direction: 'asc' | 'desc' | '';
}

export interface TableSortConfig {
  tableId: string;
  sortState: SortState;
}

@Injectable({
  providedIn: 'root'
})
export class TableSortService {
  private sortStates = new Map<string, BehaviorSubject<SortState>>();

  /**
   * Get sort state for a specific table
   */
  getSortState(tableId: string): Observable<SortState> {
    if (!this.sortStates.has(tableId)) {
      this.sortStates.set(tableId, new BehaviorSubject<SortState>({
        active: '',
        direction: ''
      }));
    }
    return this.sortStates.get(tableId)!.asObservable();
  }

  /**
   * Get current sort state value (synchronous)
   */
  getCurrentSortState(tableId: string): SortState {
    if (!this.sortStates.has(tableId)) {
      return { active: '', direction: '' };
    }
    return this.sortStates.get(tableId)!.value;
  }

  /**
   * Update sort state for a table
   */
  setSortState(tableId: string, sortState: SortState): void {
    if (!this.sortStates.has(tableId)) {
      this.sortStates.set(tableId, new BehaviorSubject<SortState>(sortState));
    } else {
      this.sortStates.get(tableId)!.next(sortState);
    }

    // Persist to session storage
    this.persistSortState(tableId, sortState);
  }

  /**
   * Clear sort state for a table
   */
  clearSortState(tableId: string): void {
    this.setSortState(tableId, { active: '', direction: '' });
  }

  /**
   * Clear all sort states
   */
  clearAllSortStates(): void {
    this.sortStates.forEach((_, tableId) => {
      this.clearSortState(tableId);
    });
  }

  /**
   * Convert Angular Material Sort to query parameters
   */
  toQueryParams(sortState: SortState): { sortBy?: string; sortOrder?: 'asc' | 'desc' } {
    if (!sortState.active || !sortState.direction) {
      return {};
    }

    return {
      sortBy: sortState.active,
      sortOrder: sortState.direction as 'asc' | 'desc'
    };
  }

  /**
   * Restore sort state from session storage
   */
  restoreSortState(tableId: string): SortState | null {
    try {
      const stored = sessionStorage.getItem(`table-sort-${tableId}`);
      if (stored) {
        const sortState = JSON.parse(stored) as SortState;
        this.setSortState(tableId, sortState);
        return sortState;
      }
    } catch (error) {
      console.error('Error restoring sort state:', error);
    }
    return null;
  }

  /**
   * Persist sort state to session storage
   */
  private persistSortState(tableId: string, sortState: SortState): void {
    try {
      if (sortState.active && sortState.direction) {
        sessionStorage.setItem(`table-sort-${tableId}`, JSON.stringify(sortState));
      } else {
        sessionStorage.removeItem(`table-sort-${tableId}`);
      }
    } catch (error) {
      console.error('Error persisting sort state:', error);
    }
  }
}
