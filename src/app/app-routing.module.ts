import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './features/login/login.component';
import { MainMenuComponent } from './features/main-menu/main-menu.component';
import { AuthGuard } from './core/guards/auth.guard';

// Event Viewer Components
import { FlightEventsAdvancedComponent } from './features/events/event-viewer/flight-events-advanced/flight-events-advanced.component';
import { StationEventsComponent } from './features/events/event-viewer/station-events/station-events.component';
import { AircraftEventsComponent } from './features/events/event-viewer/aircraft-events/aircraft-events.component';
import { FlightDelaysAdvancedComponent } from './features/events/event-viewer/flight-delays-advanced/flight-delays-advanced.component';
import { StationDelaysComponent } from './features/events/event-viewer/station-delays/station-delays.component';

// Alert Query Components
import { AcarsMessagesComponent } from './features/events/alert-query/acars-messages/acars-messages.component';
import { AircraftAlertsComponent } from './features/events/alert-query/aircraft-alerts/aircraft-alerts.component';
import { AlertMessagesComponent } from './features/events/alert-query/alert-messages/alert-messages.component';
import { AuthorizationRequestMessagesComponent } from './features/events/alert-query/authorization-request-messages/authorization-request-messages.component';
import { FlightAlertsComponent } from './features/events/alert-query/flight-alerts/flight-alerts.component';
import { FlightMessagesComponent } from './features/events/alert-query/flight-messages/flight-messages.component';
import { FocusAlertsComponent } from './features/events/alert-query/focus-alerts/focus-alerts.component';
import { StationAlertsComponent } from './features/events/alert-query/station-alerts/station-alerts.component';
import { SwitchedMessagesComponent } from './features/events/alert-query/switched-messages/switched-messages.component';

// Callsign Conflicts Components
import { CallsignConfigurationComponent } from './features/events/callsign-conflicts/configuration/configuration.component';
import { CallsignCurrentAlertsComponent } from './features/events/callsign-conflicts/current-alerts/current-alerts.component';
import { CallsignSearchComponent } from './features/events/callsign-conflicts/search/search.component';

// Access Control Components
import { MessageAccessControlComponent } from './features/message-access-control/message-access-control.component';
import { AcarsMessageAccessComponent } from './features/events/access-control/acars-message/acars-message.component';
import { SwitchedMessageAccessComponent } from './features/events/access-control/switched-message/switched-message.component';
import { AlertsAccessComponent } from './features/events/access-control/alerts/alerts.component';
import { ActivitiesAccessComponent } from './features/events/access-control/activities/activities.component';
import { ExceptionsAccessComponent } from './features/events/access-control/exceptions/exceptions.component';
import { FleetManagerColumnAccessComponent } from './features/events/access-control/fleet-manager-column/fleet-manager-column.component';
import { StationManagerColumnAccessComponent } from './features/events/access-control/station-manager-column/station-manager-column.component';
import { LaunchManagerInboundAccessComponent } from './features/events/access-control/launch-manager-inbound/launch-manager-inbound.component';
import { LaunchManagerOutboundAccessComponent } from './features/events/access-control/launch-manager-outbound/launch-manager-outbound.component';
import { LaunchManagerOtherAccessComponent } from './features/events/access-control/launch-manager-other/launch-manager-other.component';
import { FlightMessageAccessComponent } from './features/events/access-control/flight-message/flight-message.component';
import { WeatherMessageAccessComponent } from './features/events/access-control/weather-message/weather-message.component';
import { FocusMessageAccessComponent } from './features/events/access-control/focus-message/focus-message.component';

// GTM Component
import { GtmComponent } from './features/gtm/gtm.component';

// Icon Help Component
import { IconHelpComponent } from './features/icon-help/icon-help.component';

// Unified Query Component
import { UnifiedQueryComponent } from './features/unified-query/unified-query.component';

const routes: Routes = [
  // AUTHENTICATION DISABLED - Default route changed from '/login' to '/main-menu'
  { path: '', redirectTo: '/main-menu', pathMatch: 'full' },
  // { path: '', redirectTo: '/login', pathMatch: 'full' },
  // { path: 'login', component: LoginComponent },
  { 
    path: 'main-menu', 
    component: MainMenuComponent,
    // canActivate: [AuthGuard]
  },
  {
    path: 'unified-query',
    component: UnifiedQueryComponent,
    // canActivate: [AuthGuard], // AUTHENTICATION DISABLED
    data: { permission: 'viewUnifiedQuery' }
  },
  {
    path: 'reports/flight-events-advanced',
    component: FlightEventsAdvancedComponent,
    // canActivate: [AuthGuard],
    data: { permission: 'viewFlightEventsAdvanced' }
  },
  {
    path: 'reports/station-events',
    component: StationEventsComponent,
    // canActivate: [AuthGuard],
    data: { permission: 'viewStationEvents' }
  },
  {
    path: 'reports/aircraft-events',
    component: AircraftEventsComponent,
    // canActivate: [AuthGuard],
    data: { permission: 'viewAircraftEvents' }
  },
  {
    path: 'reports/flight-delays-advanced',
    component: FlightDelaysAdvancedComponent,
    // canActivate: [AuthGuard],
    data: { permission: 'viewFlightDelaysAdvanced' }
  },
  {
    path: 'reports/station-delays',
    component: StationDelaysComponent,
    // canActivate: [AuthGuard],
    data: { permission: 'viewStationDelays' }
  },
  {
    path: 'reports/acars-messages',
    component: AcarsMessagesComponent,
    // canActivate: [AuthGuard],
    data: { permission: 'viewAcarsMessages' }
  },
  {
    path: 'reports/aircraft-alerts',
    component: AircraftAlertsComponent,
    // canActivate: [AuthGuard],
    data: { permission: 'viewAircraftAlerts' }
  },
  {
    path: 'reports/alert-messages',
    component: AlertMessagesComponent,
    // canActivate: [AuthGuard],
    data: { permission: 'viewAlertMessages' }
  },
  {
    path: 'reports/authorization-request-messages',
    component: AuthorizationRequestMessagesComponent,
    // canActivate: [AuthGuard],
    data: { permission: 'viewAuthorizationRequestMessages' }
  },
  {
    path: 'reports/flight-alerts',
    component: FlightAlertsComponent,
    // canActivate: [AuthGuard],
    data: { permission: 'viewFlightAlerts' }
  },
  {
    path: 'reports/flight-messages',
    component: FlightMessagesComponent,
    // canActivate: [AuthGuard],
    data: { permission: 'viewFlightMessages' }
  },
  {
    path: 'reports/focus-alerts',
    component: FocusAlertsComponent,
    // canActivate: [AuthGuard],
    data: { permission: 'viewFocusAlerts' }
  },
  {
    path: 'reports/station-alerts',
    component: StationAlertsComponent,
    // canActivate: [AuthGuard],
    data: { permission: 'viewStationAlerts' }
  },
  {
    path: 'reports/switched-messages',
    component: SwitchedMessagesComponent,
    // canActivate: [AuthGuard],
    data: { permission: 'viewSwitchedMessages' }
  },
  {
    path: 'reports/callsign-configuration',
    component: CallsignConfigurationComponent,
    // canActivate: [AuthGuard],
    data: { permission: 'viewCallsignConfiguration' }
  },
  {
    path: 'reports/callsign-current-alerts',
    component: CallsignCurrentAlertsComponent,
    // canActivate: [AuthGuard],
    data: { permission: 'viewCallsignCurrentAlerts' }
  },
  {
    path: 'reports/callsign-search',
    component: CallsignSearchComponent,
    // canActivate: [AuthGuard],
    data: { permission: 'viewCallsignSearch' }
  },
  {
    path: 'message-access-control',
    component: MessageAccessControlComponent,
    // canActivate: [AuthGuard],
    data: { permission: 'viewMessageAccessControl' }
  },
  {
    path: 'reports/acars-message-access',
    component: AcarsMessageAccessComponent,
    // canActivate: [AuthGuard],
    data: { permission: 'viewAcarsMessageAccess' }
  },
  {
    path: 'reports/switched-message-access',
    component: SwitchedMessageAccessComponent,
    // canActivate: [AuthGuard],
    data: { permission: 'viewSwitchedMessageAccess' }
  },
  {
    path: 'reports/alerts-access',
    component: AlertsAccessComponent,
    // canActivate: [AuthGuard],
    data: { permission: 'viewAlertsAccess' }
  },
  {
    path: 'reports/activities-access',
    component: ActivitiesAccessComponent,
    // canActivate: [AuthGuard], // AUTHENTICATION DISABLED
    data: { permission: 'viewActivitiesAccess' }
  },
  {
    path: 'reports/exceptions-access',
    component: ExceptionsAccessComponent,
    // canActivate: [AuthGuard], // AUTHENTICATION DISABLED
    data: { permission: 'viewExceptionsAccess' }
  },
  {
    path: 'reports/fleet-manager-column-access',
    component: FleetManagerColumnAccessComponent,
    // canActivate: [AuthGuard], // AUTHENTICATION DISABLED
    data: { permission: 'viewFleetManagerColumnAccess' }
  },
  {
    path: 'reports/station-manager-column-access',
    component: StationManagerColumnAccessComponent,
    // canActivate: [AuthGuard], // AUTHENTICATION DISABLED
    data: { permission: 'viewStationManagerColumnAccess' }
  },
  {
    path: 'reports/launch-manager-inbound-access',
    component: LaunchManagerInboundAccessComponent,
    // canActivate: [AuthGuard], // AUTHENTICATION DISABLED
    data: { permission: 'viewLaunchManagerInboundAccess' }
  },
  {
    path: 'reports/launch-manager-outbound-access',
    component: LaunchManagerOutboundAccessComponent,
    // canActivate: [AuthGuard], // AUTHENTICATION DISABLED
    data: { permission: 'viewLaunchManagerOutboundAccess' }
  },
  {
    path: 'reports/launch-manager-other-access',
    component: LaunchManagerOtherAccessComponent,
    // canActivate: [AuthGuard], // AUTHENTICATION DISABLED
    data: { permission: 'viewLaunchManagerOtherAccess' }
  },
  {
    path: 'reports/flight-message-access',
    component: FlightMessageAccessComponent,
    // canActivate: [AuthGuard], // AUTHENTICATION DISABLED
    data: { permission: 'viewFlightMessageAccess' }
  },
  {
    path: 'reports/weather-message-access',
    component: WeatherMessageAccessComponent,
    // canActivate: [AuthGuard], // AUTHENTICATION DISABLED
    data: { permission: 'viewWeatherMessageAccess' }
  },
  {
    path: 'reports/focus-message-access',
    component: FocusMessageAccessComponent,
    // canActivate: [AuthGuard], // AUTHENTICATION DISABLED
    data: { permission: 'viewFocusMessageAccess' }
  },
  {
    path: 'gtm',
    component: GtmComponent,
    // canActivate: [AuthGuard], // AUTHENTICATION DISABLED
    data: { permission: 'viewGtm' }
  },
  {
    path: 'help/icon-help',
    component: IconHelpComponent,
    // canActivate: [AuthGuard] // AUTHENTICATION DISABLED
  },
  // AUTHENTICATION DISABLED - Wildcard redirect changed from '/login' to '/main-menu'
  { path: '**', redirectTo: '/main-menu' }
  // { path: '**', redirectTo: '/login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
