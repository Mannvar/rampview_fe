import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  FlightEventsCriteria,
  FlightEventsResponse,
  StationEventsCriteria,
  StationEventsResponse,
  AircraftEventsCriteria,
  AircraftEventsResponse,
  FlightDelaysCriteria,
  FlightDelaysResponse,
  StationDelaysCriteria,
  StationDelaysResponse,
  ExportCriteria,
  EventResponse
} from '../models/event.models';

@Injectable({
  providedIn: 'root'
})
export class EventService {

  constructor(private http: HttpClient) { }

  // Flight Events
  getFlightEvents(criteria: FlightEventsCriteria): Observable<EventResponse<FlightEventsResponse>> {
    let params = new HttpParams();
    if (criteria.fltDt) params = params.set('fltDt', criteria.fltDt);
    if (criteria.fltNbr) params = params.set('fltNbr', criteria.fltNbr);
    if (criteria.fltLeg) params = params.set('fltLeg', criteria.fltLeg);
    if (criteria.originStn) params = params.set('originStn', criteria.originStn);
    if (criteria.destStn) params = params.set('destStn', criteria.destStn);
    if (criteria.eventWindow) params = params.set('eventWindow', criteria.eventWindow);
    if (criteria.isAdvanced !== undefined) params = params.set('isAdvanced', criteria.isAdvanced.toString());
    if (criteria.sortBy) params = params.set('sortBy', criteria.sortBy);
    if (criteria.sortOrder) params = params.set('sortOrder', criteria.sortOrder);

    return this.http.get<any>(
      `${environment.apiUrl}/events/flight-events`,
      { params }
    );
  }

  // Station Events
  getStationEvents(criteria: StationEventsCriteria): Observable<EventResponse<StationEventsResponse>> {
    let params = new HttpParams()
      .set('stationCode', criteria.stationCode)
      .set('startDate', criteria.startDate)
      .set('endDate', criteria.endDate);
    
    if (criteria.sortBy) params = params.set('sortBy', criteria.sortBy);
    if (criteria.sortOrder) params = params.set('sortOrder', criteria.sortOrder);

    return this.http.get<any>(
      `${environment.apiUrl}/events/station-events`,
      { params }
    );
  }

  // Aircraft Events
  getAircraftEvents(criteria: AircraftEventsCriteria): Observable<EventResponse<AircraftEventsResponse>> {
    let params = new HttpParams()
      .set('aircraftId', criteria.aircraftId)
      .set('startDate', criteria.startDate)
      .set('endDate', criteria.endDate);
    
    if (criteria.sortBy) params = params.set('sortBy', criteria.sortBy);
    if (criteria.sortOrder) params = params.set('sortOrder', criteria.sortOrder);

    return this.http.get<any>(
      `${environment.apiUrl}/events/aircraft-events`,
      { params }
    );
  }

  // Flight Delays
  getFlightDelays(criteria: FlightDelaysCriteria): Observable<EventResponse<FlightDelaysResponse>> {
    let params = new HttpParams();
    if (criteria.fltDt) params = params.set('fltDt', criteria.fltDt);
    if (criteria.fltNbr) params = params.set('fltNbr', criteria.fltNbr);
    if (criteria.fltLeg) params = params.set('fltLeg', criteria.fltLeg);
    if (criteria.originStn) params = params.set('originStn', criteria.originStn);
    if (criteria.destStn) params = params.set('destStn', criteria.destStn);
    if (criteria.minDelayMinutes) params = params.set('minDelayMinutes', criteria.minDelayMinutes.toString());
    if (criteria.isAdvanced !== undefined) params = params.set('isAdvanced', criteria.isAdvanced.toString());
    if (criteria.sortBy) params = params.set('sortBy', criteria.sortBy);
    if (criteria.sortOrder) params = params.set('sortOrder', criteria.sortOrder);

    return this.http.get<any>(
      `${environment.apiUrl}/events/flight-delays`,
      { params }
    );
  }

  // Station Delays
  getStationDelays(criteria: StationDelaysCriteria): Observable<EventResponse<StationDelaysResponse>> {
    let params = new HttpParams()
      .set('stationCode', criteria.stationCode)
      .set('startDate', criteria.startDate)
      .set('endDate', criteria.endDate);
    
    if (criteria.minDelayMinutes) {
      params = params.set('minDelayMinutes', criteria.minDelayMinutes.toString());
    }
    if (criteria.sortBy) params = params.set('sortBy', criteria.sortBy);
    if (criteria.sortOrder) params = params.set('sortOrder', criteria.sortOrder);

    return this.http.get<any>(
      `${environment.apiUrl}/events/station-delays`,
      { params }
    );
  }

  // Export
  exportData(criteria: ExportCriteria): Observable<Blob> {
    let params = new HttpParams()
      .set('reportType', criteria.reportType)
      .set('startDate', criteria.startDate)
      .set('endDate', criteria.endDate)
      .set('format', criteria.format);

    return this.http.get(
      `${environment.apiUrl}/events/export`,
      { params, responseType: 'blob' }
    );
  }
}
