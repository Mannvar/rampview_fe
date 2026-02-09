import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface GtmTable {
  id: number;
  table: string;
  defaultColumnOrder: string;
  validationClass: string;
  excludeFilter: boolean;
  defaultFilter: string;
  complyWithFilter: boolean;
  excludeSort: boolean;
  excludeColumnsButton: boolean;
  excludeCopyButton: boolean;
  lastUser: string;
  lastModified: string;
  lastAction: string;
  versionNumber: number;
  function: string;
}

export interface GtmResponse {
  records: GtmTable[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface GtmTablesResponse {
  tables: string[];
}

@Injectable({
  providedIn: 'root'
})
export class GtmService {
  private apiUrl = `${environment.apiUrl}/gtm`;

  constructor(private http: HttpClient) {}

  /**
   * Get list of available GTM table types
   */
  getTables(): Observable<string[]> {
    return this.http.get<any>(`${this.apiUrl}/tables`).pipe(
      map(response => response.data.tables)
    );
  }

  /**
   * Get GTM table data by table name
   */
  getTableData(
    tableName: string,
    options?: {
      page?: number;
      pageSize?: number;
      sortBy?: string;
      sortOrder?: 'asc' | 'desc';
    }
  ): Observable<GtmResponse> {
    let params = new HttpParams();
    
    if (options?.page) {
      params = params.set('page', options.page.toString());
    }
    if (options?.pageSize) {
      params = params.set('pageSize', options.pageSize.toString());
    }
    if (options?.sortBy) {
      params = params.set('sortBy', options.sortBy);
    }
    if (options?.sortOrder) {
      params = params.set('sortOrder', options.sortOrder);
    }

    // Encode table name for URL
    const encodedTableName = encodeURIComponent(tableName);
    
    return this.http.get<any>(`${this.apiUrl}/${encodedTableName}`, { params }).pipe(
      map(response => response.data)
    );
  }

  /**
   * Create new GTM table record
   */
  createRecord(tableName: string, record: Partial<GtmTable>): Observable<GtmTable> {
    const encodedTableName = encodeURIComponent(tableName);
    return this.http.post<any>(`${this.apiUrl}/${encodedTableName}`, record).pipe(
      map(response => response.data)
    );
  }

  /**
   * Update GTM table record
   */
  updateRecord(tableName: string, id: number, record: Partial<GtmTable>): Observable<GtmTable> {
    const encodedTableName = encodeURIComponent(tableName);
    return this.http.put<any>(`${this.apiUrl}/${encodedTableName}/${id}`, record).pipe(
      map(response => response.data)
    );
  }

  /**
   * Delete GTM table record
   */
  deleteRecord(tableName: string, id: number): Observable<GtmTable> {
    const encodedTableName = encodeURIComponent(tableName);
    return this.http.delete<any>(`${this.apiUrl}/${encodedTableName}/${id}`).pipe(
      map(response => response.data)
    );
  }
}
