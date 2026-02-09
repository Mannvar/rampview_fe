export interface CallsignGlobalParameter {
  id?: number;
  key: string;
  description?: string;
  value: number | string;
}

export interface CallsignStationOverride {
  id?: number;
  iata: string;
  icao: string;
  name: string;
  overlapMinutes: number;
  inOutMinutes: number;
  outMinutes: number;
  inMinutes: number;
  overlapDayFlag?: boolean;
  inOutDayFlag?: boolean;
  outDayFlag?: boolean;
  inDayFlag?: boolean;
}

export interface CallsignConfigResponse {
  globals: CallsignGlobalParameter[];
  overrides: CallsignStationOverride[];
}

export interface SaveCallsignConfigRequest {
  globals: CallsignGlobalParameter[];
  overrides: CallsignStationOverride[];
}
