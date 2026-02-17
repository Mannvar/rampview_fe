import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { User, LoginRequest, LoginResponse } from '../models/auth.models';
import { environment } from '../../../environments/environment';
import { ReferenceDataService } from '../services/reference-data.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser: Observable<User | null>;

  constructor(
    private http: HttpClient,
    private router: Router,
    private referenceDataService: ReferenceDataService
  ) {
    const storedUser = localStorage.getItem('currentUser');
    this.currentUserSubject = new BehaviorSubject<User | null>(
      storedUser ? JSON.parse(storedUser) : null
    );
    this.currentUser = this.currentUserSubject.asObservable();
  }

  public get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  /**
   * Transform backend permissions array to frontend permissions object
   * Backend: ["view:reports", "export:reports", "system:admin", ...]
   * Frontend: { viewFlightEventsSimple: true, viewFlightEventsAdvanced: true, ... }
   */
  private transformPermissions(backendPermissions: string[]): any {
    // If admin or has system:admin permission, grant all permissions
    const isAdmin = backendPermissions.includes('system:admin');
    
    return {
      viewFlightEventsSimple: isAdmin || backendPermissions.includes('view:reports'),
      viewFlightEventsAdvanced: isAdmin || backendPermissions.includes('view:reports'),
      viewStationEvents: isAdmin || backendPermissions.includes('view:reports'),
      viewAircraftEvents: isAdmin || backendPermissions.includes('view:reports'),
      viewFlightDelaysSimple: isAdmin || backendPermissions.includes('view:reports'),
      viewFlightDelaysAdvanced: isAdmin || backendPermissions.includes('view:reports'),
      viewXmlData: isAdmin || backendPermissions.includes('view:reports'),
      viewAcarsMessages: isAdmin || backendPermissions.includes('view:acars'),
      viewAircraftAlerts: isAdmin || backendPermissions.includes('view:alerts'),
      viewAlertMessages: isAdmin || backendPermissions.includes('view:alerts'),
      viewAuthorizationRequestMessages: isAdmin || backendPermissions.includes('view:alerts'),
      viewFlightAlerts: isAdmin || backendPermissions.includes('view:alerts'),
      viewFlightMessages: isAdmin || backendPermissions.includes('view:alerts'),
      viewFocusAlerts: isAdmin || backendPermissions.includes('view:alerts'),
      viewStationAlerts: isAdmin || backendPermissions.includes('view:alerts'),
      viewSwitchedMessages: isAdmin || backendPermissions.includes('view:alerts'),
      viewCallsignConfiguration: isAdmin || backendPermissions.includes('view:callsign-config'),
      viewCallsignCurrentAlerts: isAdmin || backendPermissions.includes('view:callsign-conflicts'),
      viewCallsignSearch: isAdmin || backendPermissions.includes('view:callsign-conflicts'),
      viewMessageAccessControl: isAdmin || backendPermissions.includes('view:mac'),
      viewAcarsMessageAccess: isAdmin || backendPermissions.includes('view:mac'),
      viewSwitchedMessageAccess: isAdmin || backendPermissions.includes('view:mac'),
      viewAlertsAccess: isAdmin || backendPermissions.includes('view:mac'),
      viewActivitiesAccess: isAdmin || backendPermissions.includes('view:mac'),
      viewExceptionsAccess: isAdmin || backendPermissions.includes('view:mac'),
      viewFleetManagerColumnAccess: isAdmin || backendPermissions.includes('view:mac'),
      viewStationManagerColumnAccess: isAdmin || backendPermissions.includes('view:mac'),
      viewLaunchManagerInboundAccess: isAdmin || backendPermissions.includes('view:mac'),
      viewLaunchManagerOutboundAccess: isAdmin || backendPermissions.includes('view:mac'),
      viewLaunchManagerOtherAccess: isAdmin || backendPermissions.includes('view:mac'),
      viewFlightMessageAccess: isAdmin || backendPermissions.includes('view:mac'),
      viewWeatherMessageAccess: isAdmin || backendPermissions.includes('view:mac'),
      viewFocusMessageAccess: isAdmin || backendPermissions.includes('view:mac'),
      viewGtm: isAdmin || backendPermissions.includes('view:gtm'),
      viewIconHelp: true  // Always available
    };
  }

  login(username: string, password: string): Observable<User> {
    const loginRequest: LoginRequest = { username, password };
    
    return this.http.post<any>(`${environment.apiUrl}/auth/login`, loginRequest)
      .pipe(
        map(response => {
          // Backend returns: { success: true, data: { user, accessToken, refreshToken } }
          const backendUser = response.data.user;
          const accessToken = response.data.accessToken;
          const refreshToken = response.data.refreshToken;
          
          // Transform backend user to frontend format
          const user: User = {
            employeeId: backendUser.id,
            username: backendUser.username,
            firstName: backendUser.firstName,
            lastName: backendUser.lastName,
            email: backendUser.email,
            permissions: this.transformPermissions(backendUser.permissions || []),
            token: accessToken
          };
          
          // Store user details and tokens in local storage
          localStorage.setItem('currentUser', JSON.stringify(user));
          localStorage.setItem('token', accessToken);
          localStorage.setItem('refreshToken', refreshToken);
          
          this.currentUserSubject.next(user);
          
          // Load global reference data after successful login
          this.referenceDataService.loadGlobalData().subscribe({
            next: () => console.log('[AuthService] Global reference data loaded after login'),
            error: (err) => console.error('[AuthService] Failed to load reference data:', err)
          });
          
          return user;
        }),
        catchError(error => {
          console.error('Login error:', error);
          return throwError(() => error);
        })
      );
  }

  logout(): void {
    // AUTHENTICATION DISABLED - No logout functionality
    console.log('Logout called but authentication is disabled');
    return;

    /* ORIGINAL AUTHENTICATION CODE - COMMENTED OUT
    // Call backend logout endpoint
    this.http.post(`${environment.apiUrl}/auth/logout`, {}).subscribe({
      next: () => {
        // Remove user and tokens from local storage
        localStorage.removeItem('currentUser');
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        this.currentUserSubject.next(null);
        this.router.navigate(['/login']);
      },
      error: () => {
        // Still logout on error
        localStorage.removeItem('currentUser');
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        this.currentUserSubject.next(null);
        this.router.navigate(['/login']);
      }
    });
    */
  }

  refreshToken(): Observable<string> {
    const refreshToken = localStorage.getItem('refreshToken');
    return this.http.post<any>(`${environment.apiUrl}/auth/refresh`, { refreshToken })
      .pipe(
        map(response => {
          // Backend returns: { success: true, data: { accessToken, refreshToken } }
          const accessToken = response.data.accessToken;
          const newRefreshToken = response.data.refreshToken;
          
          localStorage.setItem('token', accessToken);
          localStorage.setItem('refreshToken', newRefreshToken);
          
          const currentUser = this.currentUserValue;
          if (currentUser) {
            currentUser.token = accessToken;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            this.currentUserSubject.next(currentUser);
          }
          
          return accessToken;
        })
      );
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  hasPermission(permission: keyof User['permissions']): boolean {
    // AUTHENTICATION DISABLED - Always return true for all permissions
    return true;

    /* ORIGINAL AUTHENTICATION CODE - COMMENTED OUT
    const user = this.currentUserValue;
    return user ? user.permissions[permission] : false;
    */
  }

  getCurrentUser(): Observable<User> {
    return this.http.get<User>(`${environment.apiUrl}/auth/user`);
  }
}
