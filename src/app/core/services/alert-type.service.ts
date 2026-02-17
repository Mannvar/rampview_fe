import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, shareReplay } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface AlertTypeListDto {
  ALERT_TYPE: string;
  ALERT_SUB_TYPE: string;
  DESCRIPTION: string;
}

/** Map of category key → list of alert-type DTOs */
export type AlertTypeMap = Record<string, AlertTypeListDto[]>;

@Injectable({
  providedIn: 'root'
})
export class AlertTypeService {
  /** Use a relative URL so requests go through the Angular dev-server proxy
   *  (proxy.conf.json forwards /api → http://localhost:8999) and avoid CORS. */
  private readonly apiUrl = `${environment.api.extension}/messages`;

  /** Cached observable – the single GET /all call is shared across subscribers */
  private alertTypes$: Observable<AlertTypeMap> | null = null;

  constructor(private http: HttpClient) {}

  /**
   * Fetches all alert / message type data from the backend.
   * The result is cached so subsequent calls do not trigger additional HTTP requests.
   */
  getAllAlertTypes(): Observable<AlertTypeMap> {
    if (!this.alertTypes$) {
      this.alertTypes$ = this.http.get<AlertTypeMap>(`${this.apiUrl}/all`).pipe(
        shareReplay(1),
        catchError(error => {
          console.error('Failed to fetch alert types:', error);
          // Reset cache so a retry is possible
          this.alertTypes$ = null;
          return of({} as AlertTypeMap);
        })
      );
    }
    return this.alertTypes$;
  }

  /** Force-clear the cache (e.g. after a config change) */
  clearCache(): void {
    this.alertTypes$ = null;
  }
}
