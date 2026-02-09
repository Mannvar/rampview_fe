import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface Alert {
  id: string;
  type: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  title: string;
  message: string;
  source: string;
  timestamp: string;
  status: 'active' | 'acknowledged' | 'resolved';
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  resolvedAt?: string;
  flightNumber?: string;
  aircraftId?: string;
  stationCode?: string;
  metadata?: Record<string, any>;
}

export interface AlertResponse {
  alerts: Alert[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface AlertFilters {
  severity?: string;
  category?: string;
  status?: string;
  stationCode?: string;
  flightNumber?: string;
  aircraftId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

@Injectable({
  providedIn: 'root'
})
export class AlertService {
  private apiUrl = `${environment.apiUrl}/alerts`;

  constructor(private http: HttpClient) {}

  /**
   * Get alerts with filtering and pagination
   */
  getAlerts(filters?: AlertFilters): Observable<AlertResponse> {
    let params = new HttpParams();

    if (filters) {
      if (filters.severity) params = params.set('severity', filters.severity);
      if (filters.category) params = params.set('category', filters.category);
      if (filters.status) params = params.set('status', filters.status);
      if (filters.stationCode) params = params.set('stationCode', filters.stationCode);
      if (filters.flightNumber) params = params.set('flightNumber', filters.flightNumber);
      if (filters.aircraftId) params = params.set('aircraftId', filters.aircraftId);
      if (filters.startDate) params = params.set('startDate', filters.startDate);
      if (filters.endDate) params = params.set('endDate', filters.endDate);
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
   * Get alert by ID
   */
  getAlertById(id: string): Observable<Alert> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map(response => response.data.alert)
    );
  }

  /**
   * Acknowledge an alert
   */
  acknowledgeAlert(id: string, acknowledgedBy: string): Observable<Alert> {
    return this.http.post<any>(`${this.apiUrl}/${id}/acknowledge`, { acknowledgedBy }).pipe(
      map(response => response.data.alert)
    );
  }

  /**
   * Resolve an alert
   */
  resolveAlert(id: string): Observable<Alert> {
    return this.http.post<any>(`${this.apiUrl}/${id}/resolve`, {}).pipe(
      map(response => response.data.alert)
    );
  }
}
