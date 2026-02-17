import { Injectable } from '@angular/core';
import { HttpRequest, HttpResponse, HttpHandler, HttpEvent, HttpInterceptor, HTTP_INTERCEPTORS } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { delay, dematerialize, materialize } from 'rxjs/operators';
import { User, UserPermissions } from '../models/auth.models';
import { FlightEvent, StationEvent, AircraftEvent, FlightDelay, StationDelay } from '../models/event.models';

// Mock users database
const users: User[] = [
  {
    employeeId: '608414',
    username: 'FE608414',
    firstName: 'Test',
    lastName: 'User',
    email: 'test.user@fedex.com',
    permissions: {
      viewFlightEventsSimple: true,
      viewFlightEventsAdvanced: true,
      viewStationEvents: true,
      viewAircraftEvents: true,
      viewFlightDelaysSimple: true,
      viewFlightDelaysAdvanced: true,
      viewXmlData: true,
      viewAcarsMessages: true,
      viewAircraftAlerts: true,
      viewAlertMessages: true,
      viewAuthorizationRequestMessages: true,
      viewFlightAlerts: true,
      viewFlightMessages: true,
      viewFocusAlerts: true,
      viewStationAlerts: true,
      viewSwitchedMessages: true,
      viewCallsignConfiguration: true,
      viewCallsignCurrentAlerts: true,
      viewCallsignSearch: true,
      viewMessageAccessControl: true,
      viewAcarsMessageAccess: true,
      viewSwitchedMessageAccess: true,
      viewAlertsAccess: true,
      viewActivitiesAccess: true,
      viewExceptionsAccess: true,
      viewFleetManagerColumnAccess: true,
      viewStationManagerColumnAccess: true,
      viewLaunchManagerInboundAccess: true,
      viewLaunchManagerOutboundAccess: true,
      viewLaunchManagerOtherAccess: true,
      viewFlightMessageAccess: true,
      viewWeatherMessageAccess: true,
      viewFocusMessageAccess: true,
      viewGtm: true,
      viewIconHelp: true,
      viewUnifiedQuery: true
    }
  },
  {
    employeeId: '123456',
    username: 'FE123456',
    firstName: 'Limited',
    lastName: 'User',
    email: 'limited.user@fedex.com',
    permissions: {
      viewFlightEventsSimple: true,
      viewFlightEventsAdvanced: false,
      viewStationEvents: true,
      viewAircraftEvents: false,
      viewFlightDelaysSimple: true,
      viewFlightDelaysAdvanced: false,
      viewXmlData: false,
      viewAcarsMessages: false,
      viewAircraftAlerts: false,
      viewAlertMessages: true,
      viewAuthorizationRequestMessages: false,
      viewFlightAlerts: true,
      viewFlightMessages: true,
      viewFocusAlerts: false,
      viewStationAlerts: true,
      viewSwitchedMessages: false,
      viewCallsignConfiguration: false,
      viewCallsignCurrentAlerts: true,
      viewCallsignSearch: true,
      viewMessageAccessControl: false,
      viewAcarsMessageAccess: false,
      viewSwitchedMessageAccess: true,
      viewAlertsAccess: true,
      viewActivitiesAccess: false,
      viewExceptionsAccess: true,
      viewFleetManagerColumnAccess: false,
      viewStationManagerColumnAccess: true,
      viewLaunchManagerInboundAccess: true,
      viewLaunchManagerOutboundAccess: false,
      viewLaunchManagerOtherAccess: true,
      viewFlightMessageAccess: true,
      viewWeatherMessageAccess: false,
      viewFocusMessageAccess: true,
      viewGtm: false,
      viewIconHelp: true,
      viewUnifiedQuery: true
    }
  }
];

// Mock flight events data
const mockFlightEvents: FlightEvent[] = [
  {
    flightDate: '12/09/2025',
    flightNumber: 'FX1234',
    flightLeg: '01',
    originStation: 'MEM',
    destinationStation: 'LAX',
    eventType: 'DEPARTURE',
    eventTimestamp: '2025-12-09T08:15:00',
    eventDescription: 'Flight departed on schedule',
    aircraftId: 'N123FE',
    stationCode: 'MEM'
  },
  {
    flightDate: '12/09/2025',
    flightNumber: 'FX1234',
    flightLeg: '01',
    originStation: 'MEM',
    destinationStation: 'LAX',
    eventType: 'ARRIVAL',
    eventTimestamp: '2025-12-09T11:45:00',
    eventDescription: 'Flight arrived at destination',
    aircraftId: 'N123FE',
    stationCode: 'LAX'
  },
  {
    flightDate: '12/09/2025',
    flightNumber: 'FX5678',
    flightLeg: '02',
    originStation: 'LAX',
    destinationStation: 'ORD',
    eventType: 'LOADING',
    eventTimestamp: '2025-12-09T12:30:00',
    eventDescription: 'Cargo loading in progress',
    aircraftId: 'N456FE',
    stationCode: 'LAX'
  }
];

@Injectable()
export class MockBackendInterceptor implements HttpInterceptor {
  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const { url, method, body } = request;

    return handleRoute();

    function handleRoute() {
      switch (true) {
        case url.endsWith('/auth/login') && method === 'POST':
          return authenticate();
        case url.endsWith('/auth/user') && method === 'GET':
          return getCurrentUser();
        case url.endsWith('/auth/logout') && method === 'POST':
          return logout();
        case url.includes('/reports/flight-events') && method === 'GET':
          return getFlightEvents();
        case url.includes('/reports/station-events') && method === 'GET':
          return getStationEvents();
        case url.includes('/reports/aircraft-events') && method === 'GET':
          return getAircraftEvents();
        case url.includes('/reports/flight-delays') && method === 'GET':
          return getFlightDelays();
        case url.includes('/reports/station-delays') && method === 'GET':
          return getStationDelays();
        case url.includes('/reference-data/global/') && method === 'GET':
          return getGlobalReferenceData();
        case url.includes('/reference-data/menu/') && method === 'GET':
          return getMenuReferenceData();
        default:
          // Pass through any requests not handled above
          return next.handle(request);
      }
    }

    function authenticate() {
      const { username, password } = body;
      
      // Remove 'FE' prefix if present
      const cleanUsername = username.replace(/^FE/i, '');
      const user = users.find(x => x.employeeId === cleanUsername);
      
      if (!user) {
        return error('Username or password is incorrect');
      }

      // Generate mock JWT token
      const token = 'mock-jwt-token-' + user.employeeId;
      
      return ok({
        user: {
          ...user,
          token: token
        },
        token: token,
        expiresIn: 3600
      });
    }

    function getCurrentUser() {
      const authHeader = request.headers.get('Authorization');
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return error('Unauthorized');
      }

      const token = authHeader.substring(7);
      const employeeId = token.replace('mock-jwt-token-', '');
      const user = users.find(x => x.employeeId === employeeId);
      
      if (!user) {
        return error('User not found');
      }

      return ok(user);
    }

    function logout() {
      return ok({ message: 'Logout successful' });
    }

    function getFlightEvents() {
      // Filter based on query params (simplified for demo)
      return ok({
        success: true,
        data: {
          events: mockFlightEvents,
          totalRecords: mockFlightEvents.length
        }
      });
    }

    function getStationEvents() {
      const mockStationEvents: StationEvent[] = [
        {
          stationCode: 'MEM',
          eventType: 'GATE_ASSIGNMENT',
          eventTimestamp: '2025-12-09T08:00:00',
          eventDescription: 'Gate 12 assigned to FX1234',
          flightNumber: 'FX1234',
          aircraftId: 'N123FE'
        }
      ];

      return ok({
        success: true,
        data: {
          events: mockStationEvents,
          totalRecords: mockStationEvents.length
        }
      });
    }

    function getAircraftEvents() {
      const mockAircraftEvents: AircraftEvent[] = [
        {
          aircraftId: 'N123FE',
          eventType: 'MAINTENANCE',
          eventTimestamp: '2025-12-09T07:00:00',
          eventDescription: 'Scheduled maintenance completed',
          stationCode: 'MEM',
          flightNumber: 'FX1234'
        }
      ];

      return ok({
        success: true,
        data: {
          events: mockAircraftEvents,
          totalRecords: mockAircraftEvents.length
        }
      });
    }

    function getFlightDelays() {
      const mockFlightDelays: FlightDelay[] = [
        {
          flightDate: '12/09/2025',
          flightNumber: 'FX1234',
          flightLeg: '01',
          originStation: 'MEM',
          destinationStation: 'LAX',
          delayReason: 'WEATHER',
          delayMinutes: 45,
          delayTimestamp: '2025-12-09T08:00:00',
          remarks: 'Delayed due to weather conditions at destination'
        }
      ];

      return ok({
        success: true,
        data: {
          delays: mockFlightDelays,
          totalRecords: mockFlightDelays.length
        }
      });
    }

    function getStationDelays() {
      const mockStationDelays: StationDelay[] = [
        {
          stationCode: 'MEM',
          flightNumber: 'FX1234',
          flightDate: '12/09/2025',
          delayReason: 'EQUIPMENT',
          delayMinutes: 30,
          delayTimestamp: '2025-12-09T07:30:00'
        }
      ];

      return ok({
        success: true,
        data: {
          delays: mockStationDelays,
          totalRecords: mockStationDelays.length
        }
      });
    }

    function getGlobalReferenceData() {
      // Extract data type from URL
      const parts = url.split('/');
      const dataType = parts[parts.length - 1].split('?')[0];

      let items: any[] = [];

      switch (dataType) {
        case 'stationCodes':
          items = [
            { value: 'MEM', label: 'Memphis (MEM)', category: 'Hub', metadata: { icao: 'KMEM', timezone: 'America/Chicago' } },
            { value: 'IND', label: 'Indianapolis (IND)', category: 'Hub', metadata: { icao: 'KIND', timezone: 'America/Indiana/Indianapolis' } },
            { value: 'OAK', label: 'Oakland (OAK)', category: 'Hub', metadata: { icao: 'KOAK', timezone: 'America/Los_Angeles' } },
            { value: 'DFW', label: 'Dallas/Fort Worth (DFW)', category: 'Major', metadata: { icao: 'KDFW', timezone: 'America/Chicago' } },
            { value: 'LAX', label: 'Los Angeles (LAX)', category: 'Major', metadata: { icao: 'KLAX', timezone: 'America/Los_Angeles' } },
            { value: 'ORD', label: 'Chicago O\'Hare (ORD)', category: 'Major', metadata: { icao: 'KORD', timezone: 'America/Chicago' } },
            { value: 'ATL', label: 'Atlanta (ATL)', category: 'Major', metadata: { icao: 'KATL', timezone: 'America/New_York' } },
            { value: 'JFK', label: 'New York JFK (JFK)', category: 'Major', metadata: { icao: 'KJFK', timezone: 'America/New_York' } }
          ];
          break;

        case 'aircraftTypes':
          items = [
            { value: 'B777F', label: 'Boeing 777 Freighter', category: 'Widebody', metadata: { manufacturer: 'Boeing' } },
            { value: 'B767', label: 'Boeing 767', category: 'Widebody', metadata: { manufacturer: 'Boeing' } },
            { value: 'MD11', label: 'McDonnell Douglas MD-11', category: 'Widebody', metadata: { manufacturer: 'McDonnell Douglas' } },
            { value: 'A300', label: 'Airbus A300', category: 'Widebody', metadata: { manufacturer: 'Airbus' } },
            { value: 'B757', label: 'Boeing 757', category: 'Narrowbody', metadata: { manufacturer: 'Boeing' } },
            { value: 'ATR72', label: 'ATR 72', category: 'Regional', metadata: { manufacturer: 'ATR' } },
            { value: 'C208', label: 'Cessna 208 Caravan', category: 'Feeder', metadata: { manufacturer: 'Cessna' } }
          ];
          break;

        case 'alertTypes':
          items = [
            { value: 'CRITICAL', label: 'Critical Alert', category: 'Severity', metadata: { priority: 1, color: 'red' } },
            { value: 'WARNING', label: 'Warning Alert', category: 'Severity', metadata: { priority: 2, color: 'orange' } },
            { value: 'INFO', label: 'Information Alert', category: 'Severity', metadata: { priority: 3, color: 'blue' } },
            { value: 'MAINTENANCE', label: 'Maintenance Required', category: 'Type', metadata: { priority: 2, color: 'yellow' } },
            { value: 'WEATHER', label: 'Weather Advisory', category: 'Type', metadata: { priority: 2, color: 'purple' } },
            { value: 'DELAY', label: 'Delay Notification', category: 'Type', metadata: { priority: 2, color: 'orange' } }
          ];
          break;

        default:
          return error(`Unknown global data type: ${dataType}`);
      }

      return ok({
        success: true,
        data: { items },
        meta: {
          dataType,
          scope: 'global',
          timestamp: new Date().toISOString(),
          ttl: 3600,
          totalCount: items.length
        }
      });
    }

    function getMenuReferenceData() {
      // Extract menu ID and data type from URL
      const parts = url.split('/');
      const menuIndex = parts.indexOf('menu');
      const menuId = parts[menuIndex + 1];
      const dataType = parts[menuIndex + 2]?.split('?')[0];

      let items: any[] = [];
      let ttl = 3600; // Default 1 hour

      // ACARS Messages menu
      if (menuId === 'acars-messages' && dataType === 'messageTypes') {
        items = [
          { value: 'SVC111', label: 'AEECC 620 spec-define Service Rejects -- SVC111', sortOrder: 1 },
          { value: 'SVC112', label: 'AEECC 620 spec-define Service Rejects -- SVC112', sortOrder: 2 },
          { value: 'SVC211', label: 'AEECC 620 spec-define Service Rejects -- SVC211', sortOrder: 3 },
          { value: 'SVC212', label: 'AEECC 620 spec-define Service Rejects -- SVC212', sortOrder: 4 },
          { value: 'SVC221', label: 'AEECC 620 spec-define Service Rejects -- SVC221', sortOrder: 5 },
          { value: 'SVC222', label: 'AEECC 620 spec-define Service Rejects -- SVC222', sortOrder: 6 },
          { value: 'SVC231', label: 'AEECC 620 spec-define Service Rejects -- SVC231', sortOrder: 7 },
          { value: 'SVC232', label: 'AEECC 620 spec-define Service Rejects -- SVC232', sortOrder: 8 },
          { value: 'SVC233', label: 'AEECC 620 spec-define Service Rejects -- SVC233', sortOrder: 9 },
          { value: 'SVC241', label: 'AEECC 620 spec-define Service Rejects -- SVC241', sortOrder: 10 },
          { value: 'ACKMSG', label: 'Acknowledge Message', sortOrder: 11 },
          { value: 'AIRUP', label: 'Air Up', sortOrder: 12 },
          { value: 'AIRERR', label: 'Air to Air Error', sortOrder: 13 },
          { value: 'AIRAIR', label: 'Air to Air Message', sortOrder: 14 },
          { value: 'ARRDLA', label: 'Arrival Delay', sortOrder: 15 },
          { value: 'AUTPOS', label: 'Auto Position Report', sortOrder: 16 },
          { value: 'BRDCST', label: 'Broadcast Uplink Message', sortOrder: 17 },
          { value: 'CREWEX', label: 'Crew Exchange Report', sortOrder: 18 },
          { value: 'DLASUM', label: 'Delay Summary', sortOrder: 19 },
          { value: 'DEPDLA', label: 'Departure Delay Advisory', sortOrder: 20 },
          { value: 'DVERSN', label: 'Diversion Report', sortOrder: 21 },
          { value: 'EMRGCY', label: 'Emergency Report', sortOrder: 22 },
          { value: 'ENGRPT', label: 'Engines Report (manual)', sortOrder: 23 },
          { value: 'FUEL', label: 'Fuel Report', sortOrder: 24 },
          { value: 'GATERQ', label: 'Gate Request', sortOrder: 25 },
          { value: 'HIJACK', label: 'Hijack message/7500', sortOrder: 26 },
          { value: 'INRANG', label: 'In Range Report', sortOrder: 27 },
          { value: 'INIT', label: 'Init Data Request', sortOrder: 28 },
          { value: 'LDNGRPT', label: 'Landing Report', sortOrder: 29 },
          { value: 'OFFBLK', label: 'Off Blocks', sortOrder: 30 },
          { value: 'ONBLK', label: 'On Blocks', sortOrder: 31 },
          { value: 'POSRPT', label: 'Position Report', sortOrder: 32 },
          { value: 'PROGRS', label: 'Progress Report', sortOrder: 33 },
          { value: 'SNDERR', label: 'Send Error', sortOrder: 34 },
          { value: 'STAFLT', label: 'Station Flight Message', sortOrder: 35 },
          { value: 'SWITRQ', label: 'Switch Request', sortOrder: 36 },
          { value: 'TACREV', label: 'Tactical Revision', sortOrder: 37 },
          { value: 'TKOFF', label: 'Takeoff', sortOrder: 38 },
          { value: 'UPLNK', label: 'Uplink Message', sortOrder: 39 },
          { value: 'WXTHR', label: 'Weather Message', sortOrder: 40 }
          // Add more as needed - this is a subset for demo
        ];
        ttl = 7200; // 2 hours for message types
      }

      // Aircraft Alerts menu - Alert Types
      if (menuId === 'aircraft-alerts' && dataType === 'alertTypes') {
        items = [
          { value: 'ACARSInOp', label: 'ACARS or ACARS printer is inoperative', sortOrder: 1 },
          { value: 'AOGPartArrived', label: 'AOG part arrived', sortOrder: 2 },
          { value: 'APURunCaution', label: 'APU Runtime Goal Caution', sortOrder: 3 },
          { value: 'APURunOver', label: 'APU Runtime Over Goal', sortOrder: 4 },
          { value: 'APUStartEarly', label: 'APU Started Prior to Pre-flight', sortOrder: 5 },
          { value: 'APUStartPre', label: 'APU Started for Pre-flight', sortOrder: 6 },
          { value: 'ApuInFlightStartReqd', label: 'APU in-flight start required', sortOrder: 7 },
          { value: 'APURun1', label: 'APU running (1-4 minutes)', sortOrder: 8 },
          { value: 'APURun10', label: 'APU running (10-14 minutes)', sortOrder: 9 },
          { value: 'APURun15', label: 'APU running (15-19 minutes)', sortOrder: 10 },
          { value: 'APURun20', label: 'APU running (20-24 minutes)', sortOrder: 11 },
          { value: 'APURun25', label: 'APU running (25-29 minutes)', sortOrder: 12 },
          { value: 'APURun30', label: 'APU running (30-34 minutes)', sortOrder: 13 },
          { value: 'APURun35', label: 'APU running (35-39 minutes)', sortOrder: 14 },
          { value: 'APURun40', label: 'APU running (40-44 minutes)', sortOrder: 15 },
          { value: 'APURun45', label: 'APU running (45-49 minutes)', sortOrder: 16 },
          { value: 'APURun5', label: 'APU running (5-9 minutes)', sortOrder: 17 },
          { value: 'APURun50', label: 'APU running (50-54 minutes)', sortOrder: 18 },
          { value: 'APURun55', label: 'APU running (55-59 minutes)', sortOrder: 19 },
          { value: 'APURun60', label: 'APU running (60-64 minutes)', sortOrder: 20 },
          { value: 'APURun65', label: 'APU running (65-69 minutes)', sortOrder: 21 },
          { value: 'APURun70', label: 'APU running (70-74 minutes)', sortOrder: 22 },
          { value: 'APURun75', label: 'APU running (75-79 minutes)', sortOrder: 23 },
          { value: 'APURun80', label: 'APU running (80-84 minutes)', sortOrder: 24 },
          { value: 'APURun85', label: 'APU running (85-89 minutes)', sortOrder: 25 },
          { value: 'APURun90', label: 'APU running (90+ minutes)', sortOrder: 26 },
          { value: 'APURun45EarlyStart', label: 'APU running for 45 minutes after starting 90 minutes before ETD/STD', sortOrder: 27 },
          { value: 'APURunPostBlockin10', label: 'APU running more than 10 minutes after block in', sortOrder: 28 },
          { value: 'APURunPostBlockin15', label: 'APU running more than 15 minutes after block in', sortOrder: 29 },
          { value: 'APURunPostBlockin5', label: 'APU running more than 5 minutes after block in', sortOrder: 30 },
          { value: 'ArdReadyChg', label: 'ARD Ready Status Changed', sortOrder: 31 },
          { value: 'AirStart60', label: 'Air Start Cart Required', sortOrder: 32 },
          { value: 'BlockOutNotFRAck', label: 'Aircraft blocked out with an EMR status other than Flight Ready Ack', sortOrder: 33 },
          { value: 'OpStatAOG', label: 'Aircraft is down and awaiting parts', sortOrder: 34 },
          { value: 'OverdueChkWarn30', label: 'Aircraft must take off within 30 minutes to avoid arriving after the earliest check due date', sortOrder: 35 },
          { value: 'OverdueChkWarn60', label: 'Aircraft must take off within 60 minutes to avoid arriving after the earliest check due date', sortOrder: 36 },
          { value: 'OverdueChkWarn90', label: 'Aircraft must take off within 90 minutes to avoid arriving after the earliest check due date', sortOrder: 37 },
          { value: 'NotFlightReady0', label: 'Aircraft not Flight Ready at ETD', sortOrder: 38 },
          { value: 'NotFlightReady30', label: 'Aircraft not Flight Ready at ETD -30mins', sortOrder: 39 },
          { value: 'NotFlightReady60', label: 'Aircraft not Flight Ready at ETD -60mins', sortOrder: 40 },
          { value: 'NotFlightReady90', label: 'Aircraft not Flight Ready at ETD -90mins', sortOrder: 41 },
          { value: 'NotLeft3HrsAfterFuel', label: 'Aircraft on ground 3 hours after fueling', sortOrder: 42 },
          { value: 'NotLeft4HrsAfterFuel', label: 'Aircraft on ground 4 hours after fueling', sortOrder: 43 },
          { value: 'NotLeft5HrsAfterFuel', label: 'Aircraft on ground 5 hours after fueling', sortOrder: 44 },
          { value: 'OverdueChkWarn0', label: 'Aircraft should already have taken off to avoid arriving after the earliest check due date', sortOrder: 45 },
          { value: 'AcrfStatusChange', label: 'Aircraft status change', sortOrder: 46 },
          { value: 'AVCoolingRqrd', label: 'Avionics Cooling Required', sortOrder: 47 },
          { value: 'BadCompassGate', label: 'Bad Compass Gate', sortOrder: 48 },
          { value: 'CATStatusChange', label: 'CAT status change', sortOrder: 49 },
          { value: 'ComponentOilAdd', label: 'Component OIL deferral added', sortOrder: 50 },
          { value: 'DiscAdd', label: 'Discrepancy Added', sortOrder: 51 },
          { value: 'DiscRptAlert', label: 'Discrepancy Repeat Alert', sortOrder: 52 },
          { value: 'DiscRptWarning', label: 'Discrepancy Repeat Warning', sortOrder: 53 },
          { value: 'DoorInOp', label: 'Door Inoperative', sortOrder: 54 },
          { value: 'ETICChg', label: 'ETIC changed', sortOrder: 55 },
          { value: 'ETICAlert15', label: 'ETIC expired 15 minutes ago', sortOrder: 56 },
          { value: 'ETICAlert30', label: 'ETIC expired 30 minutes ago', sortOrder: 57 },
          { value: 'ETICAlert45', label: 'ETIC expired 45 minutes ago', sortOrder: 58 },
          { value: 'ETICWarn15', label: 'ETIC expires in 15 minutes', sortOrder: 59 },
          { value: 'ETICWarn30', label: 'ETIC expires in 30 minutes', sortOrder: 60 },
          { value: 'ETICAlert60', label: 'ETIC has been expired for 1+ hours', sortOrder: 61 },
          { value: 'ETICExpired', label: 'ETIC has expired', sortOrder: 62 },
          { value: 'ETICSlip', label: 'ETIC slipped', sortOrder: 63 },
          { value: 'ETICSlipHmx', label: 'ETIC slipped - HVMX', sortOrder: 64 },
          { value: 'ETICSlipBeyondDis', label: 'ETIC slipped beyond flight dispatch minimum', sortOrder: 65 },
          { value: 'ETICSlipBeyondDisHmx', label: 'ETIC slipped beyond flight dispatch minimum - HVMX', sortOrder: 66 },
          { value: 'EtopsPdscExpiring', label: 'ETOPS Pre-Departure Service Check expiring', sortOrder: 67 },
          { value: 'EtopsPdscExpPreEtd', label: 'ETOPS Pre-Departure Service Check expiring before Estimated Time of Departure', sortOrder: 68 },
          { value: 'EtopsPdscExpired', label: 'ETOPS Pre-Departure Service Check has expired', sortOrder: 69 },
          { value: 'EtopsPdscReqd', label: 'ETOPS Pre-Departure Service Check required', sortOrder: 70 },
          { value: 'EtopsVerifFltReqd', label: 'ETOPS Verification Flight is required', sortOrder: 71 },
          { value: 'ETOPSStatusChg', label: 'ETOPS status changed', sortOrder: 72 },
          { value: 'ETOPSStatusDown', label: 'ETOPS status downgraded', sortOrder: 73 },
          { value: 'ETOPSStatusUp', label: 'ETOPS status upgraded', sortOrder: 74 },
          { value: 'EarlyAlert', label: 'Early alert', sortOrder: 75 },
          { value: 'FDRMaintReq', label: 'FDR Maintenance Required', sortOrder: 76 },
          { value: 'FltStatusReadyChg', label: 'Flight Ready Status Changed - after flight release was signed', sortOrder: 77 },
          { value: 'NotFlightReadyAck0', label: 'Flight Ready not Ack\'ed at ETD', sortOrder: 78 },
          { value: 'NotFlightReadyAck30', label: 'Flight Ready not Ack\'ed at ETD -30mins', sortOrder: 79 },
          { value: 'NotFlightReadyAck60', label: 'Flight Ready not Ack\'ed at ETD -60mins', sortOrder: 80 },
          { value: 'FltStatusUnack', label: 'Flight Status Change Unacknowleged - after flight release was signed', sortOrder: 81 },
          { value: 'InitNotFlightReady', label: 'Flight not ready after ACARS INIT', sortOrder: 82 },
          { value: 'FuelSenseItem', label: 'Fuel Sense Item', sortOrder: 83 },
          { value: 'Fueling', label: 'Fueling', sortOrder: 84 },
          { value: 'JumpSeatRestriction', label: 'Jump Seat Restriction', sortOrder: 85 },
          { value: 'LateMxAssign', label: 'Late Maintenance Assignment', sortOrder: 86 },
          { value: 'MELReqReview6', label: 'MEL Request Review -- Airbus', sortOrder: 87 },
          { value: 'MELReqReviewF', label: 'MEL Request Review -- B757', sortOrder: 88 },
          { value: 'MELReqReviewH', label: 'MEL Request Review -- B767', sortOrder: 89 },
          { value: 'MELReqReviewG', label: 'MEL Request Review -- B777', sortOrder: 90 },
          { value: 'MELReqReview7', label: 'MEL Request Review -- Boeing', sortOrder: 91 },
          { value: 'MELReqReview2', label: 'MEL Request Review -- Boeing 747', sortOrder: 92 },
          { value: 'MELReqReview8', label: 'MEL Request Review -- MD10', sortOrder: 93 },
          { value: 'MELReqReview1', label: 'MEL Request Review -- MD11', sortOrder: 94 },
          { value: 'MELReqReviewPwr', label: 'MEL Request Review -- Power Plant', sortOrder: 95 },
          { value: 'MELAdd', label: 'MEL deferral added', sortOrder: 96 },
          { value: 'MELAddAmt', label: 'MEL deferral added by AMT', sortOrder: 97 },
          { value: 'MELAddPilot', label: 'MEL deferral added by Pilot', sortOrder: 98 },
          { value: 'MaintActionRqrd', label: 'Maintenance action is required', sortOrder: 99 },
          { value: 'MxStatusChange', label: 'Maintenance status change', sortOrder: 100 },
          { value: 'MaxPowerTakeOffReqd', label: 'Maximum Power Take-off required', sortOrder: 101 },
          { value: 'NotInWork', label: 'Not in work', sortOrder: 102 },
          { value: 'EngOilAlert', label: 'Oil Consumption alert', sortOrder: 103 },
          { value: 'EngOilWarn', label: 'Oil Consumption warning', sortOrder: 104 },
          { value: 'OpStatDOA', label: 'Operational Status Changed to DOA', sortOrder: 105 },
          { value: 'PartReqrAdd', label: 'Part Requirement Added', sortOrder: 106 },
          { value: 'PlannedItemReturned', label: 'Planned Item Returned', sortOrder: 107 },
          { value: 'SWR2Station', label: 'SWR level 2 runway. Schedule aircraft inspection', sortOrder: 108 },
          { value: 'SvcChkDue', label: 'Service Check Due', sortOrder: 109 },
          { value: 'SvcChkDue1', label: 'Service Check due in 1 day', sortOrder: 110 },
          { value: 'SvcChkDue2', label: 'Service Check due in 2 days', sortOrder: 111 },
          { value: 'SvcChkDue3', label: 'Service Check due in 3 days', sortOrder: 112 },
          { value: 'DiscTfoa', label: 'Things fell off aircraft', sortOrder: 113 },
          { value: 'StatTrack', label: 'Tracking Launch Status', sortOrder: 114 },
          { value: 'TubFileNote', label: 'Tub file note added or changed', sortOrder: 115 }
        ];
        ttl = 3600; // 1 hour for alert types
      }

      // Aircraft Alerts menu - Organization Types
      if (menuId === 'aircraft-alerts' && dataType === 'organizationTypes') {
        items = [
          { value: 'AGFS', label: 'AGFS Ramp Ops', sortOrder: 1 },
          { value: 'AODE', label: 'AOD Engineering', sortOrder: 2 },
          { value: 'AODSA', label: 'AOD Safety and Airworthiness', sortOrder: 3 },
          { value: 'ATC', label: 'Air Traffic Control', sortOrder: 4 },
          { value: 'CRS', label: 'Crew Resource Scheduling', sortOrder: 5 },
          { value: 'Crw', label: 'Crews', sortOrder: 6 },
          { value: 'Exec', label: 'Executive', sortOrder: 7 },
          { value: 'Adm', label: 'Flight Coordination', sortOrder: 8 },
          { value: 'Dis', label: 'Flight Dispatch', sortOrder: 9 },
          { value: 'FltOps', label: 'Flight Operations', sortOrder: 10 },
          { value: 'FltTrn', label: 'Flight Training', sortOrder: 11 },
          { value: 'IOE', label: 'Flight Training Scheduling', sortOrder: 12 },
          { value: 'Fuel', label: 'Fueling', sortOrder: 13 },
          { value: 'GSE', label: 'GSE Maintenance', sortOrder: 14 },
          { value: 'GOC', label: 'Global Operations Control', sortOrder: 15 },
          { value: 'GSS', label: 'Global Service Solutions', sortOrder: 16 },
          { value: 'Hub', label: 'Hub', sortOrder: 17 },
          { value: 'JumpSeat', label: 'Jumpseat Administration', sortOrder: 18 },
          { value: 'LSS', label: 'Line Support Services', sortOrder: 19 },
          { value: 'MOCC', label: 'MOCC', sortOrder: 20 },
          { value: 'Mx', label: 'Maintenance', sortOrder: 21 },
          { value: 'Rmp', label: 'Ramp', sortOrder: 22 },
          { value: 'RTO', label: 'Ramp Tower Operations', sortOrder: 23 },
          { value: 'SafetyNet', label: 'Safety Net', sortOrder: 24 },
          { value: 'ShpFlrA', label: 'Shop Floor Avionics Bench', sortOrder: 25 },
          { value: 'ShpFlr', label: 'Shop Floor Power Plant', sortOrder: 26 },
          { value: 'null', label: 'null', sortOrder: 27 }
        ];
        ttl = 3600; // 1 hour for organization types
      }

      // Station Alerts menu - Alert Types
      if (menuId === 'station-alerts' && dataType === 'alertTypes') {
        items = [
          { value: 'StaArrDelay', label: 'General Arrival Delay', sortOrder: 1 },
          { value: 'StaDepartDelay', label: 'General Departure Delay', sortOrder: 2 },
          { value: 'GroundDelayPgm', label: 'Ground Delay Program - Traffic delayed on ground', sortOrder: 3 },
          { value: 'GroundStopPgm', label: 'Ground Stop Program - Traffic stopped on ground', sortOrder: 4 },
          { value: 'RunwayRev', label: 'Runways reversed', sortOrder: 5 },
          { value: 'StaClosed', label: 'Station closed', sortOrder: 6 }
        ];
        ttl = 3600; // 1 hour for alert types
      }

      // Station Alerts menu - Regions
      if (menuId === 'station-alerts' && dataType === 'regions') {
        items = [
          { value: '498', label: 'AGFS-Ramp Ops - Northeast', sortOrder: 1 },
          { value: '465', label: 'CRS-Domestic', sortOrder: 2 },
          { value: '466', label: 'CRS-International', sortOrder: 3 },
          { value: '491', label: 'Dispatch-Domestic', sortOrder: 4 },
          { value: '492', label: 'Dispatch-International', sortOrder: 5 },
          { value: '476', label: 'Exec-All', sortOrder: 6 },
          { value: '386', label: 'Flight Ops-Domestic', sortOrder: 7 },
          { value: '387', label: 'Flight Ops-International', sortOrder: 8 },
          { value: '443', label: 'Fuel-All', sortOrder: 9 },
          { value: '477', label: 'GSE-All', sortOrder: 10 },
          { value: '490', label: 'GSS-All', sortOrder: 11 },
          { value: '493', label: 'GOC-All', sortOrder: 12 },
          { value: '500', label: 'MOCC-All', sortOrder: 13 },
          { value: '444', label: 'Mx-All part 1', sortOrder: 14 },
          { value: '445', label: 'Mx-All part 2', sortOrder: 15 },
          { value: '446', label: 'Mx-All part 3', sortOrder: 16 },
          { value: '447', label: 'Mx-All part 4', sortOrder: 17 },
          { value: '448', label: 'Mx-All part 5', sortOrder: 18 },
          { value: '449', label: 'Mx-All part 6', sortOrder: 19 },
          { value: '456', label: 'Mx-Asia', sortOrder: 20 },
          { value: '450', label: 'Mx-Boston District', sortOrder: 21 },
          { value: '451', label: 'Mx-Chicago District', sortOrder: 22 },
          { value: '452', label: 'Mx-Dallas District', sortOrder: 23 },
          { value: '453', label: 'Mx-Denver District', sortOrder: 24 },
          { value: '457', label: 'Mx-Europe', sortOrder: 25 },
          { value: '454', label: 'Mx-Los Angeles District', sortOrder: 26 },
          { value: '458', label: 'Mx-Middle East', sortOrder: 27 },
          { value: '455', label: 'Mx-Minneapolis District', sortOrder: 28 },
          { value: '462', label: 'Mx-OAK-BJC-RNO-HNL-COS', sortOrder: 29 },
          { value: '459', label: 'Mx-Oklahoma City District', sortOrder: 30 },
          { value: '460', label: 'Mx-Philadelphia District', sortOrder: 31 },
          { value: '461', label: 'Mx-Salt Lake City District', sortOrder: 32 },
          { value: '463', label: 'Mx-San Francisco District', sortOrder: 33 },
          { value: '464', label: 'Mx-Seattle District', sortOrder: 34 },
          { value: '467', label: 'Mx-South/Central America', sortOrder: 35 },
          { value: '468', label: 'Mx-West Africa', sortOrder: 36 },
          { value: '472', label: 'Shop Floor Avionics-All', sortOrder: 37 },
          { value: '469', label: 'Shop Floor Avionics-ANC', sortOrder: 38 },
          { value: '470', label: 'Shop Floor Avionics-IND', sortOrder: 39 },
          { value: '471', label: 'Shop Floor Avionics-LAX', sortOrder: 40 },
          { value: '473', label: 'Shop Floor Avionics-MEM', sortOrder: 41 },
          { value: '474', label: 'Shop Floor Avionics-OAK', sortOrder: 42 },
          { value: '475', label: 'Shop Floor Power Plant-All', sortOrder: 43 },
          { value: '478', label: 'Shop Floor Power Plant-ANC', sortOrder: 44 },
          { value: '479', label: 'Shop Floor Power Plant-IND', sortOrder: 45 },
          { value: '480', label: 'Shop Floor Power Plant-LAX', sortOrder: 46 },
          { value: '481', label: 'Shop Floor Power Plant-MEM', sortOrder: 47 },
          { value: '482', label: 'Shop Floor Power Plant-OAK', sortOrder: 48 },
          { value: '483', label: 'Ramp-All', sortOrder: 49 },
          { value: '484', label: 'Ramp-Hubs', sortOrder: 50 },
          { value: '485', label: 'Ramp-Non-Hubs', sortOrder: 51 },
          { value: '486', label: 'Ramp-Outstations', sortOrder: 52 }
        ];
        ttl = 3600; // 1 hour for regions
      }

      // Alert Messages menu - Alert Types (Combined Aircraft, Flight, and Station alerts)
      if (menuId === 'alert-messages' && dataType === 'alertTypes') {
        items = [
          { value: 'ACRF_ALERT;ACARSInOp', label: 'ACARS or ACARS printer is inoperative [Aircraft Alert]', sortOrder: 1 },
          { value: 'ACRF_ALERT;AOGPartArrived', label: 'AOG part arrived [Aircraft Alert]', sortOrder: 2 },
          { value: 'ACRF_ALERT;APURunCaution', label: 'APU Runtime Goal Caution [Aircraft Alert]', sortOrder: 3 },
          { value: 'ACRF_ALERT;APURunOver', label: 'APU Runtime Over Goal [Aircraft Alert]', sortOrder: 4 },
          { value: 'ACRF_ALERT;APUStartEarly', label: 'APU Started Prior to Pre-flight [Aircraft Alert]', sortOrder: 5 },
          { value: 'ACRF_ALERT;APUStartPre', label: 'APU Started for Pre-flight [Aircraft Alert]', sortOrder: 6 },
          { value: 'ACRF_ALERT;ApuInFlightStartReqd', label: 'APU in-flight start required [Aircraft Alert]', sortOrder: 7 },
          { value: 'ACRF_ALERT;APURun1', label: 'APU running (1-4 minutes) [Aircraft Alert]', sortOrder: 8 },
          { value: 'ACRF_ALERT;APURun10', label: 'APU running (10-14 minutes) [Aircraft Alert]', sortOrder: 9 },
          { value: 'ACRF_ALERT;APURun15', label: 'APU running (15-19 minutes) [Aircraft Alert]', sortOrder: 10 },
          { value: 'ACRF_ALERT;APURun20', label: 'APU running (20-24 minutes) [Aircraft Alert]', sortOrder: 11 },
          { value: 'ACRF_ALERT;APURun25', label: 'APU running (25-29 minutes) [Aircraft Alert]', sortOrder: 12 },
          { value: 'ACRF_ALERT;APURun30', label: 'APU running (30-34 minutes) [Aircraft Alert]', sortOrder: 13 },
          { value: 'ACRF_ALERT;APURun35', label: 'APU running (35-39 minutes) [Aircraft Alert]', sortOrder: 14 },
          { value: 'ACRF_ALERT;APURun40', label: 'APU running (40-44 minutes) [Aircraft Alert]', sortOrder: 15 },
          { value: 'ACRF_ALERT;APURun45', label: 'APU running (45-49 minutes) [Aircraft Alert]', sortOrder: 16 },
          { value: 'ACRF_ALERT;APURun5', label: 'APU running (5-9 minutes) [Aircraft Alert]', sortOrder: 17 },
          { value: 'ACRF_ALERT;APURun50', label: 'APU running (50-54 minutes) [Aircraft Alert]', sortOrder: 18 },
          { value: 'ACRF_ALERT;APURun55', label: 'APU running (55-59 minutes) [Aircraft Alert]', sortOrder: 19 },
          { value: 'ACRF_ALERT;APURun60', label: 'APU running (60-64 minutes) [Aircraft Alert]', sortOrder: 20 },
          { value: 'ACRF_ALERT;APURun65', label: 'APU running (65-69 minutes) [Aircraft Alert]', sortOrder: 21 },
          { value: 'ACRF_ALERT;APURun70', label: 'APU running (70-74 minutes) [Aircraft Alert]', sortOrder: 22 },
          { value: 'ACRF_ALERT;APURun75', label: 'APU running (75-79 minutes) [Aircraft Alert]', sortOrder: 23 },
          { value: 'ACRF_ALERT;APURun80', label: 'APU running (80-84 minutes) [Aircraft Alert]', sortOrder: 24 },
          { value: 'ACRF_ALERT;APURun85', label: 'APU running (85-89 minutes) [Aircraft Alert]', sortOrder: 25 },
          { value: 'ACRF_ALERT;APURun90', label: 'APU running (90+ minutes) [Aircraft Alert]', sortOrder: 26 },
          { value: 'FLT_ALERT;ATCDelay', label: 'ATC Delay (Ground Delay Program) [Flight Alert]', sortOrder: 27 },
          { value: 'FLT_ALERT;ATCStop', label: 'ATC Stop (Ground Stop Program) [Flight Alert]', sortOrder: 28 },
          { value: 'FLT_ALERT;ATCHold', label: 'ATC hold [Flight Alert]', sortOrder: 29 },
          { value: 'FLT_ALERT;WeightExceedsEst', label: 'Actual cargo weight exceeds estimates [Flight Alert]', sortOrder: 30 },
          { value: 'FLT_ALERT;AdHocFlight', label: 'Ad Hoc flight added [Flight Alert]', sortOrder: 31 },
          { value: 'ACRF_ALERT;AirStart60', label: 'Air Start Cart Required [Aircraft Alert]', sortOrder: 32 },
          { value: 'FLT_ALERT;AirTurnBack', label: 'Air Turn Back [Flight Alert]', sortOrder: 33 },
          { value: 'FLT_ALERT;ACNAssigned90', label: 'Aircraft Assigned T-90 [Flight Alert]', sortOrder: 34 },
          { value: 'FLT_ALERT;ACNAssigned', label: 'Aircraft Assigned [Flight Alert]', sortOrder: 35 },
          { value: 'ACRF_ALERT;MELAdd', label: 'MEL deferral added [Aircraft Alert]', sortOrder: 36 },
          { value: 'ACRF_ALERT;EngOilWarn', label: 'Oil Consumption warning [Aircraft Alert]', sortOrder: 37 },
          { value: 'FLT_ALERT;TailSwap', label: 'Tail Swap [Flight Alert]', sortOrder: 38 },
          { value: 'FLT_ALERT;BlockIn', label: 'Block In [Flight Alert]', sortOrder: 39 },
          { value: 'FLT_ALERT;BlockOut', label: 'Block Out [Flight Alert]', sortOrder: 40 },
          { value: 'FLT_ALERT;WheelsOff', label: 'Wheels Off [Flight Alert]', sortOrder: 41 },
          { value: 'FLT_ALERT;WheelsOn', label: 'Wheels On [Flight Alert]', sortOrder: 42 },
          { value: 'STATION_ALERT;StaArrDelay', label: 'General Arrival Delay [Station Alert]', sortOrder: 43 },
          { value: 'STATION_ALERT;StaDepartDelay', label: 'General Departure Delay [Station Alert]', sortOrder: 44 },
          { value: 'STATION_ALERT;GroundDelayPgm', label: 'Ground Delay Program - Traffic to given destination Station delayed on ground at origin Station. [Station Alert]', sortOrder: 45 },
          { value: 'STATION_ALERT;GroundStopPgm', label: 'Ground Stop Program - Traffic to given destination Station stopped on ground at origin Station. [Station Alert]', sortOrder: 46 },
          { value: 'STATION_ALERT;RunwayRev', label: 'Runways reversed [Station Alert]', sortOrder: 47 },
          { value: 'STATION_ALERT;StaClosed', label: 'Station closed [Station Alert]', sortOrder: 48 }
        ];
        ttl = 3600; // 1 hour for alert types
      }

      // Flight Alerts menu - Alert Types (200+ flight-specific alert types)
      if (menuId === 'flight-alerts' && dataType === 'alertTypes') {
        items = [
          { value: 'ATCDelay', label: 'ATC Delay (Ground Delay Program)', sortOrder: 1 },
          { value: 'ATCStop', label: 'ATC Stop (Ground Stop Program)', sortOrder: 2 },
          { value: 'ATCHold', label: 'ATC hold', sortOrder: 3 },
          { value: 'WeightExceedsEst', label: 'Actual cargo weight exceeds estimates', sortOrder: 4 },
          { value: 'AdHocFlight', label: 'Ad Hoc flight added', sortOrder: 5 },
          { value: 'AirTurnBack', label: 'Air Turn Back', sortOrder: 6 },
          { value: 'ACNAssigned', label: 'Aircraft Assigned', sortOrder: 7 },
          { value: 'ACNAssigned90', label: 'Aircraft Assigned T-90', sortOrder: 8 },
          { value: 'AcnAsgnAdHocFlight', label: 'Aircraft assigned to Ad Hoc flight', sortOrder: 9 },
          { value: 'ACNInRng0ExcessIce', label: 'Aircraft has blocked in carrying excess dry ice', sortOrder: 10 },
          { value: 'ACNInRng0Animals', label: 'Aircraft has blocked in carrying live animals', sortOrder: 11 },
          { value: 'NonNDT', label: 'Aircraft inbound to non-NDT gate with NDT planned', sortOrder: 12 },
          { value: 'NonCoke', label: 'Aircraft inbound to non-coke cleaning gate with coke cleaning planned', sortOrder: 13 },
          { value: 'NonRadar', label: 'Aircraft inbound to non-radar gate with open item on radar system', sortOrder: 14 },
          { value: 'NosedockRestrict', label: 'Aircraft inbound to nosedock or courtyard with inoperative APU', sortOrder: 15 },
          { value: 'RRToNonTypeSta', label: 'Aircraft re-routed to station not equipped for aircraft type', sortOrder: 16 },
          { value: 'ACNInRng10', label: 'Aircraft within 10 miles of destination', sortOrder: 17 },
          { value: 'ACNInRng10ExcessIce', label: 'Aircraft within 10 miles of destination carrying excess dry ice', sortOrder: 18 },
          { value: 'ACNInRng10Animals', label: 'Aircraft within 10 miles of destination carrying live animals', sortOrder: 19 },
          { value: 'ACNInRng100', label: 'Aircraft within 100 miles of destination', sortOrder: 20 },
          { value: 'ACNInRng100ExcessIce', label: 'Aircraft within 100 miles of destination carrying excess dry ice', sortOrder: 21 },
          { value: 'ACNInRng100Animals', label: 'Aircraft within 100 miles of destination carrying live animals', sortOrder: 22 },
          { value: 'ACNInRng150', label: 'Aircraft within 150 miles of destination', sortOrder: 23 },
          { value: 'ACNInRng150ExcessIce', label: 'Aircraft within 150 miles of destination carrying excess dry ice', sortOrder: 24 },
          { value: 'ACNInRng150Animals', label: 'Aircraft within 150 miles of destination carrying live animals', sortOrder: 25 },
          { value: 'ACNInRng20', label: 'Aircraft within 20 miles of destination', sortOrder: 26 },
          { value: 'ACNInRng20ExcessIce', label: 'Aircraft within 20 miles of destination carrying excess dry ice', sortOrder: 27 },
          { value: 'ACNInRng20Animals', label: 'Aircraft within 20 miles of destination carrying live animals', sortOrder: 28 },
          { value: 'ACNInRng200', label: 'Aircraft within 200 miles of destination', sortOrder: 29 },
          { value: 'ACNInRng200ExcessIce', label: 'Aircraft within 200 miles of destination carrying excess dry ice', sortOrder: 30 },
          { value: 'ACNInRng200Animals', label: 'Aircraft within 200 miles of destination carrying live animals', sortOrder: 31 },
          { value: 'ACNInRng30', label: 'Aircraft within 30 miles of destination', sortOrder: 32 },
          { value: 'ACNInRng30ExcessIce', label: 'Aircraft within 30 miles of destination carrying excess dry ice', sortOrder: 33 },
          { value: 'ACNInRng30Animals', label: 'Aircraft within 30 miles of destination carrying live animals', sortOrder: 34 },
          { value: 'ACNInRng40', label: 'Aircraft within 40 miles of destination', sortOrder: 35 },
          { value: 'ACNInRng40ExcessIce', label: 'Aircraft within 40 miles of destination carrying excess dry ice', sortOrder: 36 },
          { value: 'ACNInRng40Animals', label: 'Aircraft within 40 miles of destination carrying live animals', sortOrder: 37 },
          { value: 'ACNInRng50', label: 'Aircraft within 50 miles of destination', sortOrder: 38 },
          { value: 'ACNInRng50ExcessIce', label: 'Aircraft within 50 miles of destination carrying excess dry ice', sortOrder: 39 },
          { value: 'ACNInRng50Animals', label: 'Aircraft within 50 miles of destination carrying live animals', sortOrder: 40 },
          { value: 'AirspaceFlowPgm', label: 'Airspace Flow Program', sortOrder: 41 },
          { value: 'StaArrDelay', label: 'Arrival Delay', sortOrder: 42 },
          { value: 'ArrGateFouled', label: 'Arrival Gate Fouled', sortOrder: 43 },
          { value: 'ACNAssignedDown', label: 'Assigned Aircraft Down', sortOrder: 44 },
          { value: 'BeaconCancel', label: 'Beacon Cancel', sortOrder: 45 },
          { value: 'BeaconHold', label: 'Beacon Hold', sortOrder: 46 },
          { value: 'BeaconHoldAck', label: 'Beacon Hold Ack', sortOrder: 47 },
          { value: 'BeaconHoldCancel', label: 'Beacon Hold Cancel', sortOrder: 48 },
          { value: 'BeaconOn', label: 'Beacon On', sortOrder: 49 },
          { value: 'BeaconOnAck', label: 'Beacon On Ack', sortOrder: 50 },
          { value: 'BeaconRqstSilent', label: 'Beacon Request Silent', sortOrder: 51 },
          { value: 'BeaconRqst', label: 'Beacon Requested', sortOrder: 52 },
          { value: 'BlockIn', label: 'Block In', sortOrder: 53 },
          { value: 'BlockOut', label: 'Block Out', sortOrder: 54 },
          { value: 'BlockTurnBack', label: 'Block Turn Back', sortOrder: 55 },
          { value: 'Bulk200', label: 'Bulk freight in excess of 200 lbs added', sortOrder: 56 },
          { value: 'CallSignConflict', label: 'Call Sign Conflict', sortOrder: 57 },
          { value: 'DeIceCWStart', label: 'Carwash de-icing has started', sortOrder: 58 },
          { value: 'DeIceCWReqst', label: 'Carwash de-icing requested', sortOrder: 59 },
          { value: 'DelayCode', label: 'Consolidated delays', sortOrder: 60 },
          { value: 'CanStuck', label: 'Container Stuck', sortOrder: 61 },
          { value: 'FuelRqstByCrew', label: 'Crew Requests Fuel Uplift', sortOrder: 62 },
          { value: 'ReReleaseSignReqd', label: 'Crew Signature required on re-released flight plan', sortOrder: 63 },
          { value: 'CrewMustBlockBy30', label: 'Crew is within 30 minutes of MBT', sortOrder: 64 },
          { value: 'CrewMustBlockBy60', label: 'Crew is within 60 minutes of MBT', sortOrder: 65 },
          { value: 'CrewMustBlockBy90', label: 'Crew is within 90 minutes of MBT', sortOrder: 66 },
          { value: 'CrewExceedDuty', label: 'Crew member has exceeded duty time', sortOrder: 67 },
          { value: 'CrewExceedFlt', label: 'Crew member has exceeded flight time', sortOrder: 68 },
          { value: 'CrewNearingDuty', label: 'Crew member is nearing duty time limit', sortOrder: 69 },
          { value: 'CrewSignReqd15', label: 'Crew signature required for flight plan release - 15 minutes prior to ETD', sortOrder: 70 },
          { value: 'CrewSignReqd30', label: 'Crew signature required for flight plan release - 30 minutes prior to ETD', sortOrder: 71 },
          { value: 'CrewSignReqdLate', label: 'Crew signature required for flight plan release - flight late, ETD passed', sortOrder: 72 },
          { value: 'CrewSign', label: 'Crew signed the flight release', sortOrder: 73 },
          { value: 'CustomsNotReq', label: 'Customs Notification Required', sortOrder: 74 },
          { value: 'DelayCodeE', label: 'Delay Code - Air Traffic Control Enroute', sortOrder: 75 },
          { value: 'DelayCodeN', label: 'Delay Code - Aircraft Dept Anomoly', sortOrder: 76 },
          { value: 'DelayCodeJ', label: 'Delay Code - Charter Delay', sortOrder: 77 },
          { value: 'DelayCodeB', label: 'Delay Code - Contract Carrier', sortOrder: 78 },
          { value: 'DelayCodeS', label: 'Delay Code - Crew Scheduling', sortOrder: 79 },
          { value: 'DelayCodeK', label: 'Delay Code - Crew Uncoded Delay', sortOrder: 80 },
          { value: 'DelayCodeD', label: 'Delay Code - Data/Computer Processing Delay', sortOrder: 81 },
          { value: 'DelayCodeY', label: 'Delay Code - Deicing', sortOrder: 82 },
          { value: 'DelayCodeQ', label: 'Delay Code - Feeder Operations', sortOrder: 83 },
          { value: 'DelayCodeC', label: 'Delay Code - Flight Crew', sortOrder: 84 },
          { value: 'DelayCodeF', label: 'Delay Code - Flight Operations Support', sortOrder: 85 },
          { value: 'DelayCodeL', label: 'Delay Code - Fueling', sortOrder: 86 },
          { value: 'DelayCodeZ', label: 'Delay Code - GOC', sortOrder: 87 },
          { value: 'DelayCodeA', label: 'Delay Code - Ground Departure Delay', sortOrder: 88 },
          { value: 'DelayCodeG', label: 'Delay Code - Ground Support Equipment', sortOrder: 89 },
          { value: 'DelayCodeH', label: 'Delay Code - Hub', sortOrder: 90 },
          { value: 'DelayCodeI', label: 'Delay Code - International', sortOrder: 91 },
          { value: 'DelayCodeX', label: 'Delay Code - Leased A/C Operations', sortOrder: 92 },
          { value: 'DelayCodeM', label: 'Delay Code - Maintenance', sortOrder: 93 },
          { value: 'DelayCodeM0', label: 'Delay Code - Maintenance M0', sortOrder: 94 },
          { value: 'DelayCodeM1', label: 'Delay Code - Maintenance M1', sortOrder: 95 },
          { value: 'DelayCodeM2', label: 'Delay Code - Maintenance M2', sortOrder: 96 },
          { value: 'DelayCodeM3', label: 'Delay Code - Maintenance M3', sortOrder: 97 },
          { value: 'DelayCodeM4', label: 'Delay Code - Maintenance M4', sortOrder: 98 },
          { value: 'DelayCodeM5', label: 'Delay Code - Maintenance M5', sortOrder: 99 },
          { value: 'DelayCodeM6', label: 'Delay Code - Maintenance M6', sortOrder: 100 },
          { value: 'DelayCodeM7', label: 'Delay Code - Maintenance M7', sortOrder: 101 },
          { value: 'DelayCodeM8', label: 'Delay Code - Maintenance M8', sortOrder: 102 },
          { value: 'DelayCodeM9', label: 'Delay Code - Maintenance M9', sortOrder: 103 },
          { value: 'DelayCodeMA', label: 'Delay Code - Maintenance MA', sortOrder: 104 },
          { value: 'DelayCodeMB', label: 'Delay Code - Maintenance MB', sortOrder: 105 },
          { value: 'DelayCodeMC', label: 'Delay Code - Maintenance MC', sortOrder: 106 },
          { value: 'DelayCodeMD', label: 'Delay Code - Maintenance MD', sortOrder: 107 },
          { value: 'DelayCodeME', label: 'Delay Code - Maintenance ME', sortOrder: 108 },
          { value: 'DelayCodeMF', label: 'Delay Code - Maintenance MF', sortOrder: 109 },
          { value: 'DelayCodeMG', label: 'Delay Code - Maintenance MG', sortOrder: 110 },
          { value: 'DelayCodeMH', label: 'Delay Code - Maintenance MH', sortOrder: 111 },
          { value: 'DelayCodeMI', label: 'Delay Code - Maintenance MI', sortOrder: 112 },
          { value: 'DelayCodeMJ', label: 'Delay Code - Maintenance MJ', sortOrder: 113 },
          { value: 'DelayCodeMK', label: 'Delay Code - Maintenance MK', sortOrder: 114 },
          { value: 'DelayCodeML', label: 'Delay Code - Maintenance ML', sortOrder: 115 },
          { value: 'DelayCodeMM', label: 'Delay Code - Maintenance MM', sortOrder: 116 },
          { value: 'DelayCodeMN', label: 'Delay Code - Maintenance MN', sortOrder: 117 },
          { value: 'DelayCodeMO', label: 'Delay Code - Maintenance MO', sortOrder: 118 },
          { value: 'DelayCodeMP', label: 'Delay Code - Maintenance MP', sortOrder: 119 },
          { value: 'DelayCodeMQ', label: 'Delay Code - Maintenance MQ', sortOrder: 120 },
          { value: 'DelayCodeMR', label: 'Delay Code - Maintenance MR', sortOrder: 121 },
          { value: 'DelayCodeMS', label: 'Delay Code - Maintenance MS', sortOrder: 122 },
          { value: 'DelayCodeMT', label: 'Delay Code - Maintenance MT', sortOrder: 123 },
          { value: 'DelayCodeMU', label: 'Delay Code - Maintenance MU', sortOrder: 124 },
          { value: 'DelayCodeMV', label: 'Delay Code - Maintenance MV', sortOrder: 125 },
          { value: 'DelayCodeMZ', label: 'Delay Code - Maintenance MZ', sortOrder: 126 },
          { value: 'DelayCodeO', label: 'Delay Code - Market Delay Coding', sortOrder: 127 },
          { value: 'DelayCodeP', label: 'Delay Code - Pre-delays', sortOrder: 128 },
          { value: 'DelayCodeV', label: 'Delay Code - Properties and Sort Systems', sortOrder: 129 },
          { value: 'DelayCodeR', label: 'Delay Code - RSO Operations', sortOrder: 130 },
          { value: 'DelayCodeT', label: 'Delay Code - Tower', sortOrder: 131 },
          { value: 'DelayCodeU', label: 'Delay Code - ULD Control and Temp Operations', sortOrder: 132 },
          { value: 'DelayCodeW', label: 'Delay Code - Weather', sortOrder: 133 },
          { value: 'StaDepartDelay', label: 'Departure Delay', sortOrder: 134 },
          { value: 'DestStaClosed', label: 'Destination Station Closed', sortOrder: 135 },
          { value: 'DestChg', label: 'Destination changed before WheelsOff', sortOrder: 136 },
          { value: 'AdhocNonDom', label: 'Domestic station not qualified', sortOrder: 137 },
          { value: 'DryIceDestSup', label: 'Dry Ice Supplemental', sortOrder: 138 },
          { value: 'DryIceDest', label: 'Dry Ice notice for destination station', sortOrder: 139 },
          { value: 'CurfewMustBlockBy30', label: 'ETA within 30 minutes of destination curfew', sortOrder: 140 },
          { value: 'CurfewMustBlockBy60', label: 'ETA within 60 minutes of destination curfew', sortOrder: 141 },
          { value: 'CurfewMustBlockBy90', label: 'ETA within 90 minutes of destination curfew', sortOrder: 142 },
          { value: 'EngInspStart', label: 'Engine inlet inspection has started', sortOrder: 143 },
          { value: 'EngInspReqst', label: 'Engine inlet inspection requested', sortOrder: 144 },
          { value: 'EstArrival015', label: 'Estimated to arrive within 11 to 15 minutes', sortOrder: 145 },
          { value: 'EstArrival020', label: 'Estimated to arrive within 16 to 20 minutes', sortOrder: 146 },
          { value: 'EstArrival030', label: 'Estimated to arrive within 21 to 30 minutes', sortOrder: 147 },
          { value: 'EstArrival045', label: 'Estimated to arrive within 31 to 45 minutes', sortOrder: 148 },
          { value: 'EstArrival060', label: 'Estimated to arrive within 46 to 60 minutes', sortOrder: 149 },
          { value: 'EstArrival005', label: 'Estimated to arrive within 5 minutes', sortOrder: 150 },
          { value: 'EstArrival010', label: 'Estimated to arrive within 6 to 10 minutes', sortOrder: 151 },
          { value: 'EtaAfterCurfew', label: 'Estimating arrival after curfew', sortOrder: 152 },
          { value: 'FADelay', label: 'FAA Delay of specific flight', sortOrder: 153 },
          { value: 'FDRNotClosed', label: 'FDR not closed', sortOrder: 154 },
          { value: 'FDRNotClosedWarn', label: 'FDR not closed warning', sortOrder: 155 },
          { value: 'RNPApproachFailed', label: 'Failed RNP AR approach', sortOrder: 156 },
          { value: 'FltDeparted', label: 'Flight Departed', sortOrder: 157 },
          { value: 'NotClosedInForte', label: 'Flight Not Closed in Forte', sortOrder: 158 },
          { value: 'CrewSignReqdAdHoc', label: 'Flight Plan Release has been issued for an ad hoc flight', sortOrder: 159 },
          { value: 'FltReinstate', label: 'Flight Re-instated', sortOrder: 160 },
          { value: 'FltDlt', label: 'Flight deleted', sortOrder: 161 },
          { value: 'CrewSignReqdDeparted', label: 'Flight departing with unsigned flight release', sortOrder: 162 },
          { value: 'FltDiverted', label: 'Flight diverted', sortOrder: 163 },
          { value: 'FltDiverted2', label: 'Flight diverted - Notify Origin', sortOrder: 164 },
          { value: 'DryIceOrigin', label: 'Flight has Dry Ice and a Dry-ice restriction', sortOrder: 165 },
          { value: 'DryIceOriginNoMel', label: 'Flight has Dry Ice and no Dry-ice restriction', sortOrder: 166 },
          { value: 'LiveAnimal', label: 'Flight has Live Animal(s)', sortOrder: 167 },
          { value: 'LiveAnimalTurnBack', label: 'Flight has Live Animal(s) and has turned back to the origin station', sortOrder: 168 },
          { value: 'Reroute', label: 'Flight re-routed', sortOrder: 169 },
          { value: 'FuelUpOffRqst', label: 'Fuel Uplift Requested', sortOrder: 170 },
          { value: 'GateSwap', label: 'Gate swap - current gate change', sortOrder: 171 },
          { value: 'GateSwap90', label: 'Gate swap - current gate change T-90', sortOrder: 172 },
          { value: 'GroundDelayPgm', label: 'Ground Delay Program', sortOrder: 173 },
          { value: 'GroundStopPgm', label: 'Ground Stop Program', sortOrder: 174 },
          { value: 'GrndTimeConflict', label: 'Ground Time Conflict', sortOrder: 175 },
          { value: 'HoldStart', label: 'Hold Start', sortOrder: 176 },
          { value: 'TaxiHold', label: 'Hold Taxi', sortOrder: 177 },
          { value: 'DeIceStart', label: 'In-gate de-icing has started', sortOrder: 178 },
          { value: 'DeIceReqst', label: 'In-gate de-icing requested', sortOrder: 179 },
          { value: 'DiscInbound', label: 'Inbound Discrepancy', sortOrder: 180 },
          { value: 'LiveCargo', label: 'Live cargo scheduled', sortOrder: 181 },
          { value: 'LongTaxi', label: 'Long Taxi', sortOrder: 182 },
          { value: 'MxProceed', label: 'Maintenance requested after block out', sortOrder: 183 },
          { value: 'JumpSeatChg', label: 'Number of jumpseaters has changed', sortOrder: 184 },
          { value: 'OrigChg', label: 'Origin Changed', sortOrder: 185 },
          { value: 'OrigStaClosed', label: 'Origin Station Closed', sortOrder: 186 },
          { value: 'PastArr1', label: 'Past arrival (1 - 14 minutes)', sortOrder: 187 },
          { value: 'PastArr120', label: 'Past arrival (120 - 179 minutes)', sortOrder: 188 },
          { value: 'PastArr15', label: 'Past arrival (15 - 29 minutes)', sortOrder: 189 },
          { value: 'PastArr180', label: 'Past arrival (180+ minutes)', sortOrder: 190 },
          { value: 'PastArr30', label: 'Past arrival (30 - 44 minutes)', sortOrder: 191 },
          { value: 'PastArr45', label: 'Past arrival (45 - 59 minutes)', sortOrder: 192 },
          { value: 'PastArr60', label: 'Past arrival (60 - 89 minutes)', sortOrder: 193 },
          { value: 'PastArr90', label: 'Past arrival (90 - 119 minutes)', sortOrder: 194 },
          { value: 'PastDepart1', label: 'Past departure (1 - 14 minutes)', sortOrder: 195 },
          { value: 'PastDepart120', label: 'Past departure (120 - 179 minutes)', sortOrder: 196 },
          { value: 'PastDepart15', label: 'Past departure (15 - 29 minutes)', sortOrder: 197 },
          { value: 'PastDepart180', label: 'Past departure (180+ minutes)', sortOrder: 198 },
          { value: 'PastDepart30', label: 'Past departure (30 - 44 minutes)', sortOrder: 199 },
          { value: 'PastDepart45', label: 'Past departure (45 - 59 minutes)', sortOrder: 200 },
          { value: 'PastDepart60', label: 'Past departure (60 - 89 minutes)', sortOrder: 201 },
          { value: 'PastDepart90', label: 'Past departure (90 - 119 minutes)', sortOrder: 202 },
          { value: 'PlanRls', label: 'Plan Release', sortOrder: 203 },
          { value: 'PlannedFuelChanged', label: 'Planned fuel quantity changed', sortOrder: 204 },
          { value: 'PlannedPushTime', label: 'Planned push time', sortOrder: 205 },
          { value: 'PostalFlightLate', label: 'Postal Flight Late', sortOrder: 206 },
          { value: 'PotDepartDelay120', label: 'Potential Departure Delay (120-179 mins)', sortOrder: 207 },
          { value: 'PotDepartDelay180', label: 'Potential Departure Delay (180+ mins)', sortOrder: 208 },
          { value: 'PotDepartDelay60', label: 'Potential Departure Delay (60-119 mins)', sortOrder: 209 },
          { value: 'PriorityFlightLate', label: 'Priority Flight Late', sortOrder: 210 },
          { value: 'PriorityFreightLate', label: 'Priority Freight Late', sortOrder: 211 },
          { value: 'PriorityFreightWarn', label: 'Priority Freight Late Warning', sortOrder: 212 },
          { value: 'PushHold', label: 'Push Hold', sortOrder: 213 },
          { value: 'ArrGateChg', label: 'Scheduled arrival gate change', sortOrder: 214 },
          { value: 'DptGateChg', label: 'Scheduled departure gate change', sortOrder: 215 },
          { value: 'DptGateChg90', label: 'Scheduled departure gate change T-90', sortOrder: 216 },
          { value: 'STDChg', label: 'Scheduled departure time changed', sortOrder: 217 },
          { value: 'RNPApproachSuccess', label: 'Successful RNP AR approach', sortOrder: 218 },
          { value: 'TailSwap', label: 'Tail Swap', sortOrder: 219 },
          { value: 'TailSwapCrew', label: 'Tail Swap - Crew Change', sortOrder: 220 },
          { value: 'TailSwapEquip', label: 'Tail Swap - Equipment Change', sortOrder: 221 },
          { value: 'TailSwapFleet', label: 'Tail Swap - Fleet Change', sortOrder: 222 },
          { value: 'TailSwapGauge', label: 'Tail Swap - Gauge Change', sortOrder: 223 },
          { value: 'TailSwapDown', label: 'Tail Swap Down', sortOrder: 224 },
          { value: 'TailSwap90', label: 'Tail Swap T-90', sortOrder: 225 },
          { value: 'TransLoad', label: 'Trans-loading', sortOrder: 226 },
          { value: 'UninspectGate', label: 'Un-inspected Gate', sortOrder: 227 },
          { value: 'OpenCargoPos', label: 'Voided/empty positions after take-off', sortOrder: 228 },
          { value: 'WheelsOff', label: 'Wheels Off', sortOrder: 229 },
          { value: 'WheelsOn', label: 'Wheels On', sortOrder: 230 }
        ];
        ttl = 3600; // 1 hour for alert types
      }

      // Flight Alerts menu - Organization Types
      if (menuId === 'flight-alerts' && dataType === 'organizationTypes') {
        items = [
          { value: 'AODE', label: 'AOD Engineering', sortOrder: 1 },
          { value: 'AODSA', label: 'AOD Safety and Airworthiness', sortOrder: 2 },
          { value: 'ATC', label: 'Air Traffic Control', sortOrder: 3 },
          { value: 'CRS', label: 'Crew Resource Scheduling', sortOrder: 4 },
          { value: 'Crw', label: 'Crews', sortOrder: 5 },
          { value: 'Exec', label: 'Executive', sortOrder: 6 },
          { value: 'Adm', label: 'Flight Coordination', sortOrder: 7 },
          { value: 'Dis', label: 'Flight Dispatch', sortOrder: 8 },
          { value: 'FltOps', label: 'Flight Operations', sortOrder: 9 },
          { value: 'FltTrn', label: 'Flight Training', sortOrder: 10 },
          { value: 'IOE', label: 'Flight Training Scheduling', sortOrder: 11 },
          { value: 'Fuel', label: 'Fueling', sortOrder: 12 },
          { value: 'GSE', label: 'GSE Maintenance', sortOrder: 13 },
          { value: 'GOC', label: 'Global Operations Control', sortOrder: 14 },
          { value: 'GSS', label: 'Global Service Solutions', sortOrder: 15 },
          { value: 'Hub', label: 'Hub', sortOrder: 16 },
          { value: 'JumpSeat', label: 'Jumpseat Administration', sortOrder: 17 },
          { value: 'LSS', label: 'Line Support Services', sortOrder: 18 },
          { value: 'MOCC', label: 'MOCC', sortOrder: 19 },
          { value: 'Mx', label: 'Maintenance', sortOrder: 20 },
          { value: 'Rmp', label: 'Ramp', sortOrder: 21 },
          { value: 'RTO', label: 'Ramp Tower Operations', sortOrder: 22 },
          { value: 'SafetyNet', label: 'Safety Net', sortOrder: 23 },
          { value: 'ShpFlrA', label: 'Shop Floor Avionics Bench', sortOrder: 24 },
          { value: 'ShpFlr', label: 'Shop Floor Power Plant', sortOrder: 25 },
          { value: 'null', label: 'null', sortOrder: 26 }
        ];
        ttl = 3600; // 1 hour for organization types
      }

      // Alert Messages menu - Organization Types
      if (menuId === 'alert-messages' && dataType === 'organizationTypes') {
        items = [
          { value: 'AODE', label: 'AOD Engineering', sortOrder: 1 },
          { value: 'AODSA', label: 'AOD Safety and Airworthiness', sortOrder: 2 },
          { value: 'ATC', label: 'Air Traffic Control', sortOrder: 3 },
          { value: 'CRS', label: 'Crew Resource Scheduling', sortOrder: 4 },
          { value: 'Crw', label: 'Crews', sortOrder: 5 },
          { value: 'Exec', label: 'Executive', sortOrder: 6 },
          { value: 'Adm', label: 'Flight Coordination', sortOrder: 7 },
          { value: 'Dis', label: 'Flight Dispatch', sortOrder: 8 },
          { value: 'FltOps', label: 'Flight Operations', sortOrder: 9 },
          { value: 'FltTrn', label: 'Flight Training', sortOrder: 10 },
          { value: 'IOE', label: 'Flight Training Scheduling', sortOrder: 11 },
          { value: 'Fuel', label: 'Fueling', sortOrder: 12 },
          { value: 'GSE', label: 'GSE Maintenance', sortOrder: 13 },
          { value: 'GOC', label: 'Global Operations Control', sortOrder: 14 },
          { value: 'GSS', label: 'Global Service Solutions', sortOrder: 15 },
          { value: 'Hub', label: 'Hub', sortOrder: 16 },
          { value: 'JumpSeat', label: 'Jumpseat Administration', sortOrder: 17 },
          { value: 'LSS', label: 'Line Support Services', sortOrder: 18 },
          { value: 'MOCC', label: 'MOCC', sortOrder: 19 },
          { value: 'Mx', label: 'Maintenance', sortOrder: 20 },
          { value: 'Rmp', label: 'Ramp', sortOrder: 21 },
          { value: 'RTO', label: 'Ramp Tower Operations', sortOrder: 22 },
          { value: 'SafetyNet', label: 'Safety Net', sortOrder: 23 },
          { value: 'ShpFlrA', label: 'Shop Floor Avionics Bench', sortOrder: 24 },
          { value: 'ShpFlr', label: 'Shop Floor Power Plant', sortOrder: 25 },
          { value: 'null', label: 'null', sortOrder: 26 }
        ];
        ttl = 3600; // 1 hour for organization types
      }

      // Alert Messages menu - Stations
      if (menuId === 'alert-messages' && dataType === 'stations') {
        items = [
          { value: 'AAR', label: 'AAR', sortOrder: 1 },
          { value: 'ABE', label: 'ABE', sortOrder: 2 },
          { value: 'ABQ', label: 'ABQ', sortOrder: 3 },
          { value: 'AMS', label: 'AMS', sortOrder: 4 },
          { value: 'ANC', label: 'ANC', sortOrder: 5 },
          { value: 'ATL', label: 'ATL', sortOrder: 6 },
          { value: 'BDL', label: 'BDL', sortOrder: 7 },
          { value: 'BOS', label: 'BOS', sortOrder: 8 },
          { value: 'BWI', label: 'BWI', sortOrder: 9 },
          { value: 'CDG', label: 'CDG', sortOrder: 10 },
          { value: 'CLT', label: 'CLT', sortOrder: 11 },
          { value: 'CVG', label: 'CVG', sortOrder: 12 },
          { value: 'DEN', label: 'DEN', sortOrder: 13 },
          { value: 'DFW', label: 'DFW', sortOrder: 14 },
          { value: 'DTW', label: 'DTW', sortOrder: 15 },
          { value: 'DUB', label: 'DUB', sortOrder: 16 },
          { value: 'EWR', label: 'EWR', sortOrder: 17 },
          { value: 'FRA', label: 'FRA', sortOrder: 18 },
          { value: 'HKG', label: 'HKG', sortOrder: 19 },
          { value: 'IAD', label: 'IAD', sortOrder: 20 },
          { value: 'IAH', label: 'IAH', sortOrder: 21 },
          { value: 'ICN', label: 'ICN', sortOrder: 22 },
          { value: 'IND', label: 'IND', sortOrder: 23 },
          { value: 'JFK', label: 'JFK', sortOrder: 24 },
          { value: 'LAS', label: 'LAS', sortOrder: 25 },
          { value: 'LAX', label: 'LAX', sortOrder: 26 },
          { value: 'LGA', label: 'LGA', sortOrder: 27 },
          { value: 'LHR', label: 'LHR', sortOrder: 28 },
          { value: 'MCI', label: 'MCI', sortOrder: 29 },
          { value: 'MCO', label: 'MCO', sortOrder: 30 },
          { value: 'MEM', label: 'MEM', sortOrder: 31 },
          { value: 'MEX', label: 'MEX', sortOrder: 32 },
          { value: 'MIA', label: 'MIA', sortOrder: 33 },
          { value: 'MSP', label: 'MSP', sortOrder: 34 },
          { value: 'NRT', label: 'NRT', sortOrder: 35 },
          { value: 'OAK', label: 'OAK', sortOrder: 36 },
          { value: 'ORD', label: 'ORD', sortOrder: 37 },
          { value: 'PDX', label: 'PDX', sortOrder: 38 },
          { value: 'PHL', label: 'PHL', sortOrder: 39 },
          { value: 'PHX', label: 'PHX', sortOrder: 40 },
          { value: 'PVG', label: 'PVG', sortOrder: 41 }, 
          { value: 'RDU', label: 'RDU', sortOrder: 42 },
          { value: 'SEA', label: 'SEA', sortOrder: 43 },
          { value: 'SFO', label: 'SFO', sortOrder: 44 },
          { value: 'SIN', label: 'SIN', sortOrder: 45 },
          { value: 'SLC', label: 'SLC', sortOrder: 46 },
          { value: 'STL', label: 'STL', sortOrder: 47 },
          { value: 'SYD', label: 'SYD', sortOrder: 48 },
          { value: 'TPE', label: 'TPE', sortOrder: 49 },
          { value: 'YYZ', label: 'YYZ', sortOrder: 50 }
        ];
        ttl = 7200; // 2 hours for station codes
      }

      // Flight Messages menu - Alert Types
      if (menuId === 'flight-messages' && dataType === 'alertTypes') {
        items = [
          { value: 'AFDFlightLegAdd', label: 'Flight leg added to desk', sortOrder: 1 },
          { value: 'AFDFlightLegDel', label: 'Flight leg deleted from desk', sortOrder: 2 },
          { value: 'AFDReroute', label: 'Flight rerouted', sortOrder: 3 },
          { value: 'JsExceptionAdd', label: 'Jumpseat Alert - a deferred maintenance item caused a jumpseat restriction to be added to an aircraft assigned to a flight with at least one jumpseater booked', sortOrder: 4 },
          { value: 'JsExceptionEnd', label: 'Jumpseat Alert - a deferred maintenance item was fixed causing a jumpseat restriction to be removed from an aircraft assigned to a flight with at least one jumpseater booked', sortOrder: 5 },
          { value: 'JsFlightCan', label: 'Jumpseat Alert - flight cancelled or deleted when it had at least one jumpseater booked', sortOrder: 6 },
          { value: 'JsEquipChg', label: 'Jumpseat Alert - the change in scheduled equipment type of a flight resulted in a change in jumpseat capacity when the flight had at least one jumpseater booked', sortOrder: 7 },
          { value: 'JsRouteChg', label: 'Jumpseat Alert - the origin or destination of the flight changed when it had at least one jumpseater booked', sortOrder: 8 },
          { value: 'JsTimeChg', label: 'Jumpseat Alert - the scheduled departure or scheduled arrival of a flight was changed when it had at least one jumpseater booked', sortOrder: 9 },
          { value: 'JsFreeBirdCan', label: 'Jumpseat alert - Free Bird Cancellation', sortOrder: 10 },
          { value: 'JsInternetCan', label: 'Jumpseat alert - Internet Cancellation', sortOrder: 11 },
          { value: 'JsFocusAdd', label: 'Jumpseat alert - JS1/JS2 added', sortOrder: 12 },
          { value: 'JsFocusAddBlock', label: 'Jumpseat alert - JS1/JS2 block added', sortOrder: 13 },
          { value: 'JsFocusDelBlock', label: 'Jumpseat alert - JS1/JS2 block removed', sortOrder: 14 },
          { value: 'JsFocusAddBook', label: 'Jumpseat alert - JS1/JS2 book added', sortOrder: 15 },
          { value: 'JsFocusDelBook', label: 'Jumpseat alert - JS1/JS2 book removed', sortOrder: 16 },
          { value: 'JsFocusDel', label: 'Jumpseat alert - JS1/JS2 removed', sortOrder: 17 },
          { value: 'JsBumped', label: 'Jumpseat alert - Jumpseat Bumped', sortOrder: 18 },
          { value: 'JsPersonCan', label: 'Jumpseat alert - Person Cancelled', sortOrder: 19 },
          { value: 'JsStandbyBumped', label: 'Jumpseat alert - Standby Bumped', sortOrder: 20 },
          { value: 'JsReserved', label: 'Jumpseat alert - change in Jumpseats Reserved', sortOrder: 21 },
          { value: 'JsStandbyRes', label: 'Jumpseat alert - change in Standby Reserved', sortOrder: 22 },
          { value: 'JsAvailSeatsChg', label: 'Jumpseat alert - the jumpseat capacity differs between the current aircraft and the original equipment type, or between the current and previously assigned aircraft', sortOrder: 23 },
          { value: 'UnasgDomBox', label: 'Unassigned Domestic Box Leg', sortOrder: 24 },
          { value: 'UnasgDomFlt', label: 'Unassigned Domestic Flight Leg', sortOrder: 25 },
          { value: 'UnasgDomIndy', label: 'Unassigned Indy Leg', sortOrder: 26 },
          { value: 'UnasgIntlBox', label: 'Unassigned International Box Leg', sortOrder: 27 },
          { value: 'UnasgIntlFlt', label: 'Unassigned International Flight Leg', sortOrder: 28 }
        ];
        ttl = 1800; // 30 minutes for flight alert types
      }

      // Flight Messages menu - Organization Types (reuse alert-messages organizations)
      if (menuId === 'flight-messages' && dataType === 'organizationTypes') {
        items = [
          { value: '3', label: 'AODE', sortOrder: 1 },
          { value: '68', label: 'AODSA', sortOrder: 2 },
          { value: '69', label: 'ATC', sortOrder: 3 },
          { value: '70', label: 'CRS', sortOrder: 4 },
          { value: '71', label: 'Crews', sortOrder: 5 },
          { value: '72', label: 'Exec', sortOrder: 6 },
          { value: '73', label: 'Mx', sortOrder: 7 },
          { value: '74', label: 'MOCC', sortOrder: 8 },
          { value: '75', label: 'Rmp', sortOrder: 9 },
          { value: '76', label: 'Sec', sortOrder: 10 },
          { value: '77', label: 'Std', sortOrder: 11 },
          { value: '78', label: 'ATC-Intl', sortOrder: 12 },
          { value: '79', label: 'ATC-Ops', sortOrder: 13 },
          { value: '80', label: 'Crews-Chief Pilots', sortOrder: 14 },
          { value: '81', label: 'Crews-Dispatchers', sortOrder: 15 },
          { value: '82', label: 'Crews-Flight Attendants', sortOrder: 16 },
          { value: '83', label: 'Crews-Pilots', sortOrder: 17 },
          { value: '84', label: 'Exec-Cargo', sortOrder: 18 },
          { value: '85', label: 'Exec-Safety', sortOrder: 19 },
          { value: '86', label: 'Exec-Sr Mgmt', sortOrder: 20 },
          { value: '87', label: 'Mx-ENG', sortOrder: 21 },
          { value: '88', label: 'Mx-QA', sortOrder: 22 },
          { value: '89', label: 'Mx-SHOPS', sortOrder: 23 },
          { value: '90', label: 'MOCC-AOC', sortOrder: 24 },
          { value: '91', label: 'Rmp-Hub', sortOrder: 25 },
          { value: '92', label: 'Rmp-Outstations', sortOrder: 26 }
        ];
        ttl = 3600; // 1 hour for organization types
      }

      // Flight Messages menu - Stations (reuse alert-messages stations)
      if (menuId === 'flight-messages' && dataType === 'stations') {
        items = [
          { value: 'AAR', label: 'AAR', sortOrder: 1 },
          { value: 'ABE', label: 'ABE', sortOrder: 2 },
          { value: 'ABQ', label: 'ABQ', sortOrder: 3 },
          { value: 'AMS', label: 'AMS', sortOrder: 4 },
          { value: 'ANC', label: 'ANC', sortOrder: 5 },
          { value: 'ATL', label: 'ATL', sortOrder: 6 },
          { value: 'BDL', label: 'BDL', sortOrder: 7 },
          { value: 'BOS', label: 'BOS', sortOrder: 8 },
          { value: 'BWI', label: 'BWI', sortOrder: 9 },
          { value: 'CDG', label: 'CDG', sortOrder: 10 },
          { value: 'CLT', label: 'CLT', sortOrder: 11 },
          { value: 'CVG', label: 'CVG', sortOrder: 12 },
          { value: 'DEN', label: 'DEN', sortOrder: 13 },
          { value: 'DFW', label: 'DFW', sortOrder: 14 },
          { value: 'DTW', label: 'DTW', sortOrder: 15 },
          { value: 'DUB', label: 'DUB', sortOrder: 16 },
          { value: 'EWR', label: 'EWR', sortOrder: 17 },
          { value: 'FRA', label: 'FRA', sortOrder: 18 },
          { value: 'HKG', label: 'HKG', sortOrder: 19 },
          { value: 'IAD', label: 'IAD', sortOrder: 20 },
          { value: 'IAH', label: 'IAH', sortOrder: 21 },
          { value: 'ICN', label: 'ICN', sortOrder: 22 },
          { value: 'IND', label: 'IND', sortOrder: 23 },
          { value: 'JFK', label: 'JFK', sortOrder: 24 },
          { value: 'LAS', label: 'LAS', sortOrder: 25 },
          { value: 'LAX', label: 'LAX', sortOrder: 26 },
          { value: 'LGA', label: 'LGA', sortOrder: 27 },
          { value: 'LHR', label: 'LHR', sortOrder: 28 },
          { value: 'MCI', label: 'MCI', sortOrder: 29 },
          { value: 'MCO', label: 'MCO', sortOrder: 30 },
          { value: 'MEM', label: 'MEM', sortOrder: 31 },
          { value: 'MEX', label: 'MEX', sortOrder: 32 },
          { value: 'MIA', label: 'MIA', sortOrder: 33 },
          { value: 'MSP', label: 'MSP', sortOrder: 34 },
          { value: 'NRT', label: 'NRT', sortOrder: 35 },
          { value: 'OAK', label: 'OAK', sortOrder: 36 },
          { value: 'ORD', label: 'ORD', sortOrder: 37 },
          { value: 'PDX', label: 'PDX', sortOrder: 38 },
          { value: 'PHL', label: 'PHL', sortOrder: 39 },
          { value: 'PHX', label: 'PHX', sortOrder: 40 },
          { value: 'PVG', label: 'PVG', sortOrder: 41 },
          { value: 'RDU', label: 'RDU', sortOrder: 42 },
          { value: 'SEA', label: 'SEA', sortOrder: 43 },
          { value: 'SFO', label: 'SFO', sortOrder: 44 },
          { value: 'SIN', label: 'SIN', sortOrder: 45 },
          { value: 'SLC', label: 'SLC', sortOrder: 46 },
          { value: 'STL', label: 'STL', sortOrder: 47 },
          { value: 'SYD', label: 'SYD', sortOrder: 48 },
          { value: 'TPE', label: 'TPE', sortOrder: 49 },
          { value: 'YYZ', label: 'YYZ', sortOrder: 50 }
        ];
        ttl = 7200; // 2 hours for station codes
      }

      // Authorization Request Messages menu - Message Types
      if (menuId === 'authorization-request-messages' && dataType === 'messageTypes') {
        items = [
          { value: 'AUTH_REQ_NEW', label: 'New Authorization Request', sortOrder: 1 },
          { value: 'AUTH_REQ_UPDATE', label: 'Authorization Request Update', sortOrder: 2 },
          { value: 'AUTH_REQ_CANCEL', label: 'Authorization Request Cancellation', sortOrder: 3 },
          { value: 'AUTH_APPROVED', label: 'Authorization Approved', sortOrder: 4 },
          { value: 'AUTH_DENIED', label: 'Authorization Denied', sortOrder: 5 },
          { value: 'AUTH_PENDING', label: 'Authorization Pending Review', sortOrder: 6 },
          { value: 'AUTH_EXPIRED', label: 'Authorization Expired', sortOrder: 7 },
          { value: 'AUTH_ESCALATED', label: 'Authorization Escalated', sortOrder: 8 },
          { value: 'CUSTOMS_AUTH', label: 'Customs Authorization Request', sortOrder: 9 },
          { value: 'SECURITY_AUTH', label: 'Security Clearance Request', sortOrder: 10 },
          { value: 'OVERFLIGHT_AUTH', label: 'Overflight Authorization', sortOrder: 11 },
          { value: 'LANDING_AUTH', label: 'Landing Authorization', sortOrder: 12 },
          { value: 'CREW_AUTH', label: 'Crew Authorization Request', sortOrder: 13 },
          { value: 'CARGO_AUTH', label: 'Cargo Authorization Request', sortOrder: 14 },
          { value: 'HAZMAT_AUTH', label: 'Hazardous Material Authorization', sortOrder: 15 }
        ];
        ttl = 1800; // 30 minutes
      }

      // FOCUS Alerts menu - Message Types
      if (menuId === 'focus-alerts' && dataType === 'messageTypes') {
        items = [
          { value: 'FOCUS_FLIGHT_ADD', label: 'FOCUS Flight Added', sortOrder: 1 },
          { value: 'FOCUS_FLIGHT_DEL', label: 'FOCUS Flight Deleted', sortOrder: 2 },
          { value: 'FOCUS_FLIGHT_MOD', label: 'FOCUS Flight Modified', sortOrder: 3 },
          { value: 'FOCUS_TIME_CHG', label: 'FOCUS Schedule Time Change', sortOrder: 4 },
          { value: 'FOCUS_ROUTE_CHG', label: 'FOCUS Route Change', sortOrder: 5 },
          { value: 'FOCUS_EQUIP_CHG', label: 'FOCUS Equipment Change', sortOrder: 6 },
          { value: 'FOCUS_GATE_CHG', label: 'FOCUS Gate Change', sortOrder: 7 },
          { value: 'FOCUS_DELAY', label: 'FOCUS Flight Delay', sortOrder: 8 },
          { value: 'FOCUS_CANCEL', label: 'FOCUS Flight Cancellation', sortOrder: 9 },
          { value: 'FOCUS_DIVERT', label: 'FOCUS Flight Diversion', sortOrder: 10 },
          { value: 'FOCUS_CREW_CHG', label: 'FOCUS Crew Change', sortOrder: 11 },
          { value: 'FOCUS_LOAD_PLAN', label: 'FOCUS Load Plan Update', sortOrder: 12 },
          { value: 'FOCUS_FUEL_REQ', label: 'FOCUS Fuel Requirement Change', sortOrder: 13 },
          { value: 'FOCUS_WX_ALERT', label: 'FOCUS Weather Alert', sortOrder: 14 },
          { value: 'FOCUS_NOTAM', label: 'FOCUS NOTAM Alert', sortOrder: 15 },
          { value: 'FOCUS_MAINT_REQ', label: 'FOCUS Maintenance Required', sortOrder: 16 },
          { value: 'FOCUS_PAX_COUNT', label: 'FOCUS Passenger Count Update', sortOrder: 17 },
          { value: 'FOCUS_CARGO_UPDATE', label: 'FOCUS Cargo Update', sortOrder: 18 }
        ];
        ttl = 1800; // 30 minutes
      }

      // Switched Messages menu - Message Types
      if (menuId === 'switched-messages' && dataType === 'messageTypes') {
        items = [
          { value: 'SWITCH_AIRCRAFT', label: 'Aircraft Switched', sortOrder: 1 },
          { value: 'SWITCH_CREW', label: 'Crew Switched', sortOrder: 2 },
          { value: 'SWITCH_GATE', label: 'Gate Switched', sortOrder: 3 },
          { value: 'SWITCH_ROUTE', label: 'Route Switched', sortOrder: 4 },
          { value: 'SWITCH_EQUIPMENT', label: 'Equipment Type Switched', sortOrder: 5 },
          { value: 'SWITCH_TAIL', label: 'Tail Number Switched', sortOrder: 6 },
          { value: 'SWITCH_FLIGHT_NUM', label: 'Flight Number Switched', sortOrder: 7 },
          { value: 'SWITCH_DEPARTURE', label: 'Departure Time Switched', sortOrder: 8 },
          { value: 'SWITCH_ARRIVAL', label: 'Arrival Time Switched', sortOrder: 9 },
          { value: 'SWITCH_ORIGIN', label: 'Origin Airport Switched', sortOrder: 10 },
          { value: 'SWITCH_DEST', label: 'Destination Airport Switched', sortOrder: 11 },
          { value: 'SWITCH_CAPTAIN', label: 'Captain Switched', sortOrder: 12 },
          { value: 'SWITCH_FO', label: 'First Officer Switched', sortOrder: 13 },
          { value: 'SWITCH_DISPATCHER', label: 'Dispatcher Switched', sortOrder: 14 },
          { value: 'SWITCH_MAINTENANCE', label: 'Maintenance Team Switched', sortOrder: 15 },
          { value: 'SWITCH_RAMP_ZONE', label: 'Ramp Zone Switched', sortOrder: 16 }
        ];
        ttl = 1800; // 30 minutes
      }

      if (items.length === 0) {
        return error(`Unknown menu data: ${menuId}/${dataType}`);
      }

      return ok({
        success: true,
        data: { items },
        meta: {
          dataType,
          scope: menuId,
          timestamp: new Date().toISOString(),
          ttl,
          totalCount: items.length
        }
      });
    }

    function ok(body?: any) {
      return of(new HttpResponse({ status: 200, body }))
        .pipe(delay(500)); // Simulate server response delay
    }

    function error(message: string) {
      return throwError(() => ({ error: { message } }))
        .pipe(materialize(), delay(500), dematerialize());
    }
  }
}

export const mockBackendProvider = {
  provide: HTTP_INTERCEPTORS,
  useClass: MockBackendInterceptor,
  multi: true
};
