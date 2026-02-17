import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AuthService } from '../../core/auth/auth.service';
import { User } from '../../core/models/auth.models';
import { NavItem, NavSubItem } from '../../shared/components/app-toolbar/app-toolbar.component';
import { BreadcrumbItem } from '../../shared/components/breadcrumb/breadcrumb.component';
import { AlertTypeService, AlertTypeListDto } from '../../core/services/alert-type.service';

/**
 * Represents one message / alert category shown in the filter section.
 * Adding a new category only requires pushing an entry into `messageCategories`.
 */
export interface MessageCategory {
  /** Key returned by the backend map (e.g. 'acars', 'weatherMessage') */
  backendKey: string;
  /** Human-readable label for the UI */
  label: string;
  /** Material icon name */
  icon: string;
  /** Options fetched from the backend */
  options: AlertTypeListDto[];
  /** Currently selected ALERT_SUB_TYPE values */
  selectedValues: string[];
  /** Loading / error states */
  loading: boolean;
  hasError: boolean;
}

@Component({
  selector: 'app-unified-query',
  templateUrl: './unified-query.component.html',
  styleUrls: ['./unified-query.component.scss']
})
export class UnifiedQueryComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // Toolbar & navigation
  currentUser: User | null = null;
  toolbarNavItems: NavItem[] = [];
  breadcrumbItems: BreadcrumbItem[] = [
    { label: 'Home', link: '/main-menu' },
    { label: 'Rampview Query' }
  ];
  searchCriteriaCollapsed = false;

  // Form fields
  flightDate: string = '';
  flightNumber: string = '';
  flightLeg: string = '';
  tailNumber: string = '';
  originStation: string = '';
  destStation: string = '';
  startDate: string = '';
  startTime: string = '';
  endDate: string = '';
  endTime: string = '';

  // Severity selections
  severities = {
    all: true,
    critical: true,
    urgent: true,
    exception: true,
    normal: true,
    info: true
  };

  // ---------- Dynamic message / alert categories ----------
  /** Global loading flag for the initial API call */
  categoriesLoading = true;
  categoriesError = false;

  /**
   * Single source of truth for every message-type dropdown.
   * To add a new category, just append an entry here – no other code changes needed.
   */
  messageCategories: MessageCategory[] = [
    { backendKey: 'acars',          label: 'ACARS Messages',   icon: 'message',              options: [], selectedValues: [], loading: true, hasError: false },
    { backendKey: 'aircraft',       label: 'Aircraft Alerts',  icon: 'airplanemode_active',  options: [], selectedValues: [], loading: true, hasError: false },
    { backendKey: 'flight',         label: 'Flight Alerts',    icon: 'flight',               options: [], selectedValues: [], loading: true, hasError: false },
    { backendKey: 'flightMessage',  label: 'Flight Messages',  icon: 'email',                options: [], selectedValues: [], loading: true, hasError: false },
    { backendKey: 'focus',          label: 'FOCUS Alerts',     icon: 'center_focus_strong',  options: [], selectedValues: [], loading: true, hasError: false },
    { backendKey: 'station',        label: 'Station Alerts',   icon: 'location_city',        options: [], selectedValues: [], loading: true, hasError: false },
    { backendKey: 'weatherMessage', label: 'Weather Messages',  icon: 'cloud',               options: [], selectedValues: [], loading: true, hasError: false },
    { backendKey: 'inputEvent',     label: 'Input Events',     icon: 'input',                options: [], selectedValues: [], loading: true, hasError: false },
  ];

  // Display options
  selectAllMessageTypes = false;
  includeProfileMaint: boolean = false;
  resultLimit: string = '1,000';
  stationFormat: 'icao' | 'iata' = 'icao';
  aircraftFormat: 'regNo' | 'acn' = 'regNo';
  
  optionalColumnsAll: boolean = true;
  optionalColumns = {
    messageClass: true,
    flightDate: true,
    aircraftTailNumber: true,
    stationIATA: true,
    originStationIATA: true,
    destStationIATA: true,
    openIndicator: true,
    flightNumber: true,
    aircraftReg: true,
    stationICAO: true,
    originStationICAO: true,
    destStationICAO: true,
    closedDateTime: true,
    flightLeg: true,
    aircraftFleet: true,
    gate: true,
    deptGate: true,
    arrGate: true,
    statusCode: true,
    launchStage: true,
    equipmentType: true,
    deptRampZone: true,
    arrRampZone: true,
    comments: true
  };

  constructor(
    private router: Router,
    private authService: AuthService,
    private alertTypeService: AlertTypeService
  ) { }

  ngOnInit(): void {
    this.currentUser = this.authService.currentUserValue;
    this.buildToolbarNavItems();
    this.initializeDates();
    this.loadAlertTypes();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ---------- Alert-type data loading ----------

  /** Single API call to populate every category dropdown */
  private loadAlertTypes(): void {
    this.categoriesLoading = true;
    this.categoriesError = false;

    this.alertTypeService.getAllAlertTypes()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          console.log('[UnifiedQuery] Raw API response keys:', Object.keys(data));
          // Log one sample entry so we can verify the DTO field names
          const sampleKey = Object.keys(data).find(k => data[k]?.length > 0);
          if (sampleKey) {
            console.log('[UnifiedQuery] Sample item from "' + sampleKey + '":', data[sampleKey][0]);
          }

          this.messageCategories.forEach(cat => {
            const list = data[cat.backendKey];
            cat.options = Array.isArray(list) ? this.normalizeOptions(list) : [];
            cat.loading = false;
            cat.hasError = false;
          });
          this.categoriesLoading = false;
        },
        error: () => {
          this.messageCategories.forEach(cat => {
            cat.loading = false;
            cat.hasError = true;
          });
          this.categoriesLoading = false;
          this.categoriesError = true;
        }
      });
  }

  /**
   * Normalizes each raw item from the API to ensure it has the expected
   * ALERT_TYPE / ALERT_SUB_TYPE / DESCRIPTION fields, regardless of the
   * casing the backend actually sends (e.g. alert_type, alertType, ALERT_TYPE).
   */
  private normalizeOptions(rawList: any[]): AlertTypeListDto[] {
    return rawList.map(item => {
      // Try multiple possible field names for each property
      const alertType = item.ALERT_TYPE ?? item.alert_type ?? item.alertType ?? '';
      const alertSubType = item.ALERT_SUB_TYPE ?? item.alert_sub_type ?? item.alertSubType ?? '';
      const description = item.DESCRIPTION ?? item.description ?? item.desc ?? '';
      return {
        ALERT_TYPE: alertType,
        ALERT_SUB_TYPE: alertSubType,
        DESCRIPTION: description
      };
    });
  }

  /** Retry loading if the initial call failed */
  retryLoadAlertTypes(): void {
    this.alertTypeService.clearCache();
    this.messageCategories.forEach(cat => {
      cat.loading = true;
      cat.hasError = false;
      cat.options = [];
      cat.selectedValues = [];
    });
    this.loadAlertTypes();
  }

  // ---------- Category helpers ----------

  /** Toggle "select all" across every category */
  toggleAllMessageTypes(): void {
    this.messageCategories.forEach(cat => {
      cat.selectedValues = this.selectAllMessageTypes
        ? cat.options.map(o => o.ALERT_SUB_TYPE)
        : [];
    });
  }

  /** Called when an individual category's selection changes */
  onCategorySelectionChange(): void {
    // Keep the master toggle in sync
    this.selectAllMessageTypes = this.messageCategories
      .filter(cat => cat.options.length > 0)
      .every(cat => cat.selectedValues.length === cat.options.length);
  }

  /** Build a display label showing how many items are selected */
  getSelectionSummary(cat: MessageCategory): string {
    if (cat.selectedValues.length === 0) return 'None selected';
    if (cat.selectedValues.length === cat.options.length) return 'All selected';
    return `${cat.selectedValues.length} of ${cat.options.length} selected`;
  }

  get userName(): string {
    if (!this.currentUser) return '';
    return `${this.currentUser.firstName || ''} ${this.currentUser.lastName || ''}`.trim()
      || this.currentUser.username;
  }

  /** Build toolbar nav items - mirrors main-menu structure for consistent navigation */
  buildToolbarNavItems(): void {
    this.toolbarNavItems = [
      { title: 'Alert Query', icon: 'notifications', subItems: [
        { title: 'ACARS Messages', icon: 'message', route: '/reports/acars-messages' },
        { title: 'Aircraft', icon: 'airplanemode_active', route: '/reports/aircraft-alerts' },
        { title: 'Alert Messages', icon: 'notification_important', route: '/reports/alert-messages' },
        { title: 'Flight Alerts', icon: 'flight', route: '/reports/flight-alerts' },
        { title: 'Flight Messages', icon: 'email', route: '/reports/flight-messages' },
        { title: 'FOCUS Alerts', icon: 'center_focus_strong', route: '/reports/focus-alerts' },
        { title: 'Station', icon: 'location_city', route: '/reports/station-alerts' },
        { title: 'Switched Messages', icon: 'swap_horiz', route: '/reports/switched-messages' }
      ]},
      { title: 'Event Viewer', icon: 'event', subItems: [
        { title: 'Flight Events', icon: 'flight_land', route: '/reports/flight-events-advanced' },
        { title: 'Station Events', icon: 'location_on', route: '/reports/station-events' },
        { title: 'Aircraft Events', icon: 'airplanemode_active', route: '/reports/aircraft-events' },
        { title: 'Flight Delays', icon: 'access_time', route: '/reports/flight-delays-advanced' }
      ]},
      { title: 'GTM', icon: 'local_shipping', route: '/gtm' },
      { title: 'Rampview Query', icon: 'manage_search', route: '/unified-query' },
      { title: 'Help', icon: 'help', subItems: [
        { title: 'Icon Help', icon: 'help_outline', route: '/help/icon-help' }
      ]}
    ];
  }

  onToolbarNavItemClicked(navItem: NavItem): void {
    if (navItem.route) {
      this.router.navigate([navItem.route]);
    }
  }

  onToolbarNavSubItemClicked(navSubItem: NavSubItem): void {
    this.router.navigate([navSubItem.route]);
  }

  goHome(): void {
    this.router.navigate(['/main-menu']);
  }

  logout(): void {
    this.router.navigate(['/main-menu']);
  }

  initializeDates(): void {
    const now = new Date();
    const endDate = new Date(now);
    const startDate = new Date(now);
    startDate.setDate(startDate.getDate() - 1);

    this.startDate = this.formatDate(startDate);
    this.startTime = '00:00';
    this.endDate = this.formatDate(endDate);
    this.endTime = '23:59';
  }

  formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  // Severity methods
  toggleAllSeverities(): void {
    const allChecked = this.severities.all;
    this.severities.critical = allChecked;
    this.severities.urgent = allChecked;
    this.severities.exception = allChecked;
    this.severities.normal = allChecked;
    this.severities.info = allChecked;
  }

  updateSeverityAll(): void {
    this.severities.all = 
      this.severities.critical && 
      this.severities.urgent && 
      this.severities.exception && 
      this.severities.normal && 
      this.severities.info;
  }

  // Optional columns methods
  toggleAllColumns(): void {
    const allChecked = this.optionalColumnsAll;
    Object.keys(this.optionalColumns).forEach(key => {
      (this.optionalColumns as any)[key] = allChecked;
    });
  }

  updateColumnsAll(): void {
    this.optionalColumnsAll = Object.values(this.optionalColumns).every(val => val);
  }

  // Search action
  performSearch(): void {
    // Build a selections map from the dynamic categories
    const selections: Record<string, string[]> = {};
    this.messageCategories.forEach(cat => {
      selections[cat.backendKey] = cat.selectedValues;
    });

    console.log('Performing search with criteria:', {
      flightDate: this.flightDate,
      flightNumber: this.flightNumber,
      flightLeg: this.flightLeg,
      tailNumber: this.tailNumber,
      originStation: this.originStation,
      destStation: this.destStation,
      startDate: this.startDate,
      startTime: this.startTime,
      endDate: this.endDate,
      endTime: this.endTime,
      severities: this.severities,
      ...selections
    });

    // TODO: Implement actual search API call
    alert('Search functionality to be implemented with backend API');
  }

  // Reset form to defaults
  resetForm(): void {
    this.flightDate = '';
    this.flightNumber = '';
    this.flightLeg = '';
    this.tailNumber = '';
    this.originStation = '';
    this.destStation = '';
    this.initializeDates();

    this.severities = {
      all: true,
      critical: true,
      urgent: true,
      exception: true,
      normal: true,
      info: true
    };

    this.selectAllMessageTypes = false;
    this.includeProfileMaint = false;
    this.resultLimit = '1,000';
    this.stationFormat = 'icao';
    this.aircraftFormat = 'regNo';

    // Clear all category selections
    this.messageCategories.forEach(cat => {
      cat.selectedValues = [];
    });

    this.optionalColumnsAll = true;
    Object.keys(this.optionalColumns).forEach(key => {
      (this.optionalColumns as any)[key] = true;
    });
  }
}
