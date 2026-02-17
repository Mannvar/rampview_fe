export interface User {
  employeeId: string;
  username: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  permissions: UserPermissions;
  token?: string;
}

export interface UserPermissions {
  viewFlightEventsSimple: boolean;
  viewFlightEventsAdvanced: boolean;
  viewStationEvents: boolean;
  viewAircraftEvents: boolean;
  viewFlightDelaysSimple: boolean;
  viewFlightDelaysAdvanced: boolean;
  viewXmlData: boolean;
  viewAcarsMessages: boolean;
  viewAircraftAlerts: boolean;
  viewAlertMessages: boolean;
  viewAuthorizationRequestMessages: boolean;
  viewFlightAlerts: boolean;
  viewFlightMessages: boolean;
  viewFocusAlerts: boolean;
  viewStationAlerts: boolean;
  viewSwitchedMessages: boolean;
  viewCallsignConfiguration: boolean;
  viewCallsignCurrentAlerts: boolean;
  viewCallsignSearch: boolean;
  viewMessageAccessControl: boolean;
  viewAcarsMessageAccess: boolean;
  viewSwitchedMessageAccess: boolean;
  viewAlertsAccess: boolean;
  viewActivitiesAccess: boolean;
  viewExceptionsAccess: boolean;
  viewFleetManagerColumnAccess: boolean;
  viewStationManagerColumnAccess: boolean;
  viewLaunchManagerInboundAccess: boolean;
  viewLaunchManagerOutboundAccess: boolean;
  viewLaunchManagerOtherAccess: boolean;
  viewFlightMessageAccess: boolean;
  viewWeatherMessageAccess: boolean;
  viewFocusMessageAccess: boolean;
  viewGtm: boolean;
  viewIconHelp: boolean;
  viewUnifiedQuery: boolean;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
  expiresIn: number;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  token: string;
  expiresIn: number;
}
