// Base Event Criteria
export interface BaseEventCriteria {
  isAdvanced?: boolean;
}

// Flight Events
export interface FlightEventsCriteria extends BaseEventCriteria {
  fltDt?: string;
  fltNbr?: string;
  fltLeg?: string;
  originStn?: string;
  destStn?: string;
  eventWindow?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface FlightEvent {
  flightDate: string;
  flightNumber: string;
  flightLeg: string;
  originStation: string;
  destinationStation: string;
  eventType: string;
  eventTimestamp: string;
  eventDescription: string;
  aircraftId?: string;
  stationCode?: string;
}

export interface FlightEventsResponse {
  events: FlightEvent[];
  totalRecords: number;
}

// Station Events
export interface StationEventsCriteria extends BaseEventCriteria {
  stationCode: string;
  startDate: string;
  endDate: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface StationEvent {
  stationCode: string;
  eventType: string;
  eventTimestamp: string;
  eventDescription: string;
  flightNumber?: string;
  aircraftId?: string;
}

export interface StationEventsResponse {
  events: StationEvent[];
  totalRecords: number;
}

// Aircraft Events
export interface AircraftEventsCriteria extends BaseEventCriteria {
  aircraftId: string;
  startDate: string;
  endDate: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface AircraftEvent {
  aircraftId: string;
  eventType: string;
  eventTimestamp: string;
  eventDescription: string;
  stationCode?: string;
  flightNumber?: string;
}

export interface AircraftEventsResponse {
  events: AircraftEvent[];
  totalRecords: number;
}

// Flight Delays
export interface FlightDelaysCriteria extends BaseEventCriteria {
  fltDt?: string;
  fltNbr?: string;
  fltLeg?: string;
  originStn?: string;
  destStn?: string;
  minDelayMinutes?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface FlightDelay {
  flightDate: string;
  flightNumber: string;
  flightLeg: string;
  originStation: string;
  destinationStation: string;
  delayReason: string;
  delayMinutes: number;
  delayTimestamp: string;
  remarks?: string;
}

export interface FlightDelaysResponse {
  delays: FlightDelay[];
  totalRecords: number;
}

// Station Delays
export interface StationDelaysCriteria extends BaseEventCriteria {
  stationCode: string;
  startDate: string;
  endDate: string;
  minDelayMinutes?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface StationDelay {
  stationCode: string;
  flightNumber: string;
  flightDate: string;
  delayReason: string;
  delayMinutes: number;
  delayTimestamp: string;
}

export interface StationDelaysResponse {
  delays: StationDelay[];
  totalRecords: number;
}

// XML Export
export interface ExportCriteria extends BaseEventCriteria {
  reportType: string;
  startDate: string;
  endDate: string;
  format: 'xml' | 'json';
}

// Common response structure
export interface EventResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  errors?: string[];
}
