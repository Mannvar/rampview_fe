import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { CallsignSearchRequest, CallsignSearchResponse } from '../models/callsign-search.models';

@Injectable({
  providedIn: 'root'
})
export class CallsignSearchService {

  constructor(private http: HttpClient) {}

  search(request: CallsignSearchRequest): Observable<CallsignSearchResponse> {
    // Backend expects POST with body: { startDate, endDate, stationCode?, callsign? }
    const body = {
      startDate: request.dateStart || '',
      endDate: request.dateEnd || '',
      stationCode: request.station,
      callsign: request.flightNumber
    };

    return this.http.post<any>(`${environment.apiUrl}/v1/callsign-conflicts/search`, body).pipe(
      map(response => {
        // Backend returns: { success, data: { conflicts, totalConflicts, searchCriteria, generatedAt } }
        // Transform to match frontend expectation
        return {
          results: response.data.conflicts || [],
          totalCount: response.data.totalConflicts || 0  // Match interface property name
        };
      }),
      catchError(error => {
        console.error('Callsign search failed:', error);
        return of({ results: [], totalCount: 0 });
      })
    );
  }
}
