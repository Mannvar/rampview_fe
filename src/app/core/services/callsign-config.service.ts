import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  CallsignGlobalParameter,
  CallsignStationOverride,
  CallsignConfigResponse,
  SaveCallsignConfigRequest
} from '../models/callsign-config.models';

@Injectable({ providedIn: 'root' })
export class CallsignConfigService {
  private apiUrl = `${environment.apiUrl}/callsign-config`; // expect backend endpoint

  constructor(private http: HttpClient) {}

  getConfig(): Observable<CallsignConfigResponse> {
    return this.http.get<any>(this.apiUrl).pipe(
      map(response => {
        // Backend returns: { success, data: { globalParameters, stationOverrides } }
        const backendData = response.data;
        
        // Map backend global parameters to frontend format
        const globals: CallsignGlobalParameter[] = (backendData.globalParameters || []).map((param: any) => ({
          id: param.id,
          key: param.parameterName,
          value: param.parameterValue,
          description: param.description
        }));
        
        // Map backend station overrides to frontend format
        const overrides: CallsignStationOverride[] = (backendData.stationOverrides || []).map((override: any) => ({
          id: override.id,
          iata: override.stationCode,
          icao: override.stationCode, // Backend doesn't have separate ICAO, use station code
          name: override.stationName,
          // Map the single parameter to the appropriate field based on parameterName
          overlapMinutes: override.parameterName === 'OVERLAP' ? override.parameterValue : 0,
          inOutMinutes: override.parameterName === 'IN_OUT' ? override.parameterValue : 0,
          outMinutes: override.parameterName === 'CALL_SIGN_CONFLICT_OUT_MINS' ? override.parameterValue : 0,
          inMinutes: override.parameterName === 'CALL_SIGN_CONFLICT_IN_MINS' ? override.parameterValue : 0,
          overlapDayFlag: override.active || false,
          inOutDayFlag: override.active || false,
          outDayFlag: override.active || false,
          inDayFlag: override.active || false
        }));
        
        return { globals, overrides };
      }),
      catchError(error => {
        console.error('[CallsignConfigService] getConfig failed:', error);
        return of({ globals: [], overrides: [] });
      })
    );
  }

  saveConfig(payload: SaveCallsignConfigRequest): Observable<void> {
    return this.http.post<any>(this.apiUrl, payload).pipe(
      map(() => void 0),
      catchError(error => {
        console.error('[CallsignConfigService] saveConfig failed:', error);
        throw error;
      })
    );
  }
}
