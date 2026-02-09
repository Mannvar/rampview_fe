export interface CallsignSearchRequest {
  station?: string;
  flightNumber?: string;
  tail?: string;
  origin?: string;
  destination?: string;
  dateStart?: string;
  dateEnd?: string;
}

export interface ConflictDetail {
  flight: string;
  tail: string;
  origDest: string;
  out: string;
  in: string;
}

export interface ConflictParameter {
  parameter: string;
  station: string;
  details: ConflictDetail[];
  conflictTime?: string;
}

export interface CallsignSearchResult {
  id: number;
  iata: string;
  creationTime: string;
  closedTime: string;
  conflicts: ConflictParameter[];
}

export interface CallsignSearchResponse {
  results: CallsignSearchResult[];
  totalCount: number;
}
