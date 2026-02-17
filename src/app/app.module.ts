import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MAT_SNACK_BAR_DEFAULT_OPTIONS } from '@angular/material/snack-bar';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { MaterialModule } from './shared/material/material.module';
import { SharedModule } from './shared/shared.module';

// Services
import { ReferenceDataService } from './core/services/reference-data.service';

// Components
import { LoginComponent } from './features/login/login.component';
import { MainMenuComponent } from './features/main-menu/main-menu.component';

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

// GTM Components
import { GtmComponent } from './features/gtm/gtm.component';
import { ConfirmDialogComponent } from './features/gtm/confirm-dialog/confirm-dialog.component';

// Icon Help Component
import { IconHelpComponent } from './features/icon-help/icon-help.component';

// Unified Query Component
import { UnifiedQueryComponent } from './features/unified-query/unified-query.component';

// Interceptors
import { JwtInterceptor } from './core/interceptors/jwt.interceptor';
import { ErrorInterceptor } from './core/interceptors/error.interceptor';
import { mockBackendProvider } from './core/interceptors/mock-backend.interceptor';
import { environment } from '../environments/environment';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    MainMenuComponent,
    FlightEventsAdvancedComponent,
    StationEventsComponent,
    AircraftEventsComponent,
    FlightDelaysAdvancedComponent,
    StationDelaysComponent,
    AcarsMessagesComponent,
    AircraftAlertsComponent,
    AlertMessagesComponent,
    AuthorizationRequestMessagesComponent,
    FlightAlertsComponent,
    FlightMessagesComponent,
    FocusAlertsComponent,
    StationAlertsComponent,
    SwitchedMessagesComponent,
    CallsignConfigurationComponent,
    CallsignCurrentAlertsComponent,
    CallsignSearchComponent,
    MessageAccessControlComponent,
    AcarsMessageAccessComponent,
    SwitchedMessageAccessComponent,
    AlertsAccessComponent,
    ActivitiesAccessComponent,
    ExceptionsAccessComponent,
    FleetManagerColumnAccessComponent,
    StationManagerColumnAccessComponent,
    LaunchManagerInboundAccessComponent,
    LaunchManagerOutboundAccessComponent,
    LaunchManagerOtherAccessComponent,
    FlightMessageAccessComponent,
    WeatherMessageAccessComponent,
    FocusMessageAccessComponent,
    GtmComponent,
    ConfirmDialogComponent,
    IconHelpComponent,
    UnifiedQueryComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    HttpClientModule,
    ReactiveFormsModule,
    FormsModule,
    MaterialModule,
    SharedModule
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: JwtInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: ErrorInterceptor, multi: true },
    {
      provide: MAT_SNACK_BAR_DEFAULT_OPTIONS,
      useValue: {
        verticalPosition: 'top',
        horizontalPosition: 'center',
        duration: 3000,
        panelClass: ['custom-snackbar']
      }
    },
    // Only provide mock backend if enabled in environment
    ...(environment.features.enableMockBackend ? [mockBackendProvider] : [])
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
