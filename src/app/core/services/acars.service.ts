import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface AcarsMessage {
  id: string;
  messageType: string;
  flightNumber: string;
  aircraftId: string;
  stationCode: string;
  timestamp: string;
  content: string;
  status: 'received' | 'processing' | 'processed' | 'error';
  priority: 'normal' | 'high' | 'urgent';
  metadata?: Record<string, any>;
}

export interface AcarsResponse {
  messages: AcarsMessage[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface AcarsFilters {
  messageType?: string;
  flightNumber?: string;
  aircraftId?: string;
  stationCode?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  searchText?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

@Injectable({
  providedIn: 'root'
})
export class AcarsService {
  private apiUrl = `${environment.apiUrl}/acars/messages`;

  constructor(private http: HttpClient) {}

  /**
   * Get ACARS messages with filtering and pagination
   */
  getMessages(filters?: AcarsFilters): Observable<AcarsResponse> {
    let params = new HttpParams();

    if (filters) {
      if (filters.messageType) params = params.set('messageType', filters.messageType);
      if (filters.flightNumber) params = params.set('flightNumber', filters.flightNumber);
      if (filters.aircraftId) params = params.set('aircraftId', filters.aircraftId);
      if (filters.stationCode) params = params.set('stationCode', filters.stationCode);
      if (filters.status) params = params.set('status', filters.status);
      if (filters.startDate) params = params.set('startDate', filters.startDate);
      if (filters.endDate) params = params.set('endDate', filters.endDate);
      if (filters.searchText) params = params.set('search', filters.searchText);
      if (filters.page) params = params.set('page', filters.page.toString());
      if (filters.pageSize) params = params.set('pageSize', filters.pageSize.toString());
      if (filters.sortBy) params = params.set('sortBy', filters.sortBy);
      if (filters.sortOrder) params = params.set('sortOrder', filters.sortOrder);
    }

    return this.http.get<any>(this.apiUrl, { params }).pipe(
      map(response => response.data)
    );
  }

  /**
   * Get ACARS message by ID
   */
  getMessageById(id: string): Observable<AcarsMessage> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map(response => response.data.message)
    );
  }

  /**
   * Search ACARS messages
   */
  searchMessages(searchText: string, filters?: Partial<AcarsFilters>): Observable<AcarsResponse> {
    return this.getMessages({ ...filters, searchText });
  }
}
