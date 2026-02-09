# Reference Data Caching Architecture

## Overview

This document describes the architecture for loading, caching, and managing reference data (dropdown options, lookup values, etc.) from the backend. The system supports both **global reference data** (shared across the application) and **menu-specific reference data** (unique to particular features).

## Architecture Goals

1. **Performance**: Load reference data once and cache it locally
2. **Flexibility**: Support both global and menu-specific data
3. **Lazy Loading**: Load menu-specific data only when needed
4. **Freshness**: Support cache expiration and refresh
5. **Type Safety**: Full TypeScript support with proper interfaces
6. **Scalability**: Easy to extend for new menu items and data types

## Core Concepts

### 1. Reference Data Types

- **Global Reference Data**: Shared across multiple features (e.g., station codes, aircraft types, alert types)
- **Menu-Specific Reference Data**: Unique to a specific menu/feature (e.g., ACARS message types)
- **Cache Scope**: Each data type has a scope (`global` or menu identifier like `acars-messages`)

### 2. Data Loading Strategy

```
┌─────────────────────────────────────────────────────────────┐
│                    Application Startup                       │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  APP_INITIALIZER loads critical global reference data  │ │
│  │  - Station codes (ICAO/IATA)                          │ │
│  │  - Aircraft types                                      │ │
│  │  - Common alert types                                  │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                 User Navigates to Menu Item                  │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Component ngOnInit() requests menu-specific data      │ │
│  │  - Check cache first                                   │ │
│  │  - If not cached or expired, fetch from backend       │ │
│  │  - Store in cache with TTL                            │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### 3. Cache Management

- **In-Memory Cache**: Using RxJS BehaviorSubject for reactive updates
- **TTL (Time-To-Live)**: Each cache entry has expiration time
- **Manual Refresh**: Components can force refresh if needed
- **Cache Keys**: Structured as `scope:dataType` (e.g., `global:stationCodes`, `acars-messages:messageTypes`)

## Implementation Structure

### File Organization

```
frontend/src/app/
├── core/
│   ├── models/
│   │   └── reference-data.models.ts      # Interfaces & types
│   └── services/
│       └── reference-data.service.ts      # Main service
├── core/interceptors/
│   └── mock-backend.interceptor.ts        # Mock API endpoints
└── app.module.ts                          # APP_INITIALIZER setup
```

## Data Model Structure

### API Response Format

```typescript
{
  "success": true,
  "data": {
    "items": [
      { "value": "SVC111", "label": "Service Message 111", "metadata": {...} },
      { "value": "SVC112", "label": "Service Message 112", "metadata": {...} }
    ]
  },
  "meta": {
    "dataType": "messageTypes",
    "scope": "acars-messages",
    "timestamp": "2025-12-23T10:00:00Z",
    "ttl": 3600
  }
}
```

### Cache Entry Structure

```typescript
{
  key: "acars-messages:messageTypes",
  data: [...items],
  cachedAt: Date,
  expiresAt: Date,
  scope: "acars-messages",
  dataType: "messageTypes"
}
```

## API Endpoints

### Global Reference Data

- `GET /api/reference-data/global` - Load all global reference data at startup
- `GET /api/reference-data/global/:dataType` - Load specific global data type

### Menu-Specific Reference Data

- `GET /api/reference-data/menu/:menuId` - Load all data for a specific menu
- `GET /api/reference-data/menu/:menuId/:dataType` - Load specific data type for a menu

### Cache Management

- `POST /api/reference-data/refresh` - Request cache refresh from backend

## Usage Examples

### 1. Loading Global Data (Automatic)

Global data is loaded automatically on application startup via APP_INITIALIZER:

```typescript
// In app.module.ts
export function initializeApp(referenceDataService: ReferenceDataService) {
  return () => referenceDataService.loadGlobalData();
}

@NgModule({
  providers: [
    {
      provide: APP_INITIALIZER,
      useFactory: initializeApp,
      deps: [ReferenceDataService],
      multi: true
    }
  ]
})
```

### 2. Using Global Data in Components

```typescript
export class MyComponent implements OnInit {
  stationCodes$: Observable<ReferenceDataItem[]>;

  constructor(private refDataService: ReferenceDataService) {}

  ngOnInit() {
    // Get global station codes (already loaded)
    this.stationCodes$ = this.refDataService.getGlobalData('stationCodes');
  }
}
```

### 3. Loading Menu-Specific Data

```typescript
export class AcarsMessagesComponent implements OnInit {
  messageTypes$: Observable<ReferenceDataItem[]>;

  constructor(private refDataService: ReferenceDataService) {}

  ngOnInit() {
    // Load menu-specific data (loads on first request, cached thereafter)
    this.messageTypes$ = this.refDataService.getMenuData(
      'acars-messages',
      'messageTypes'
    );
  }
}
```

### 4. Force Refresh

```typescript
// Refresh specific data
this.refDataService.refreshData('acars-messages', 'messageTypes').subscribe();

// Refresh all global data
this.refDataService.refreshGlobalData().subscribe();
```

### 5. Using in HTML Templates

```html
<!-- Global data -->
<mat-select formControlName="stationCode">
  <mat-option *ngFor="let station of stationCodes$ | async" [value]="station.value">
    {{ station.label }}
  </mat-option>
</mat-select>

<!-- Menu-specific data -->
<mat-select formControlName="messageTypes" multiple>
  <mat-option *ngFor="let type of messageTypes$ | async" [value]="type.value">
    {{ type.label }}
  </mat-option>
</mat-select>
```

## Configuration

### Default Settings (environment.ts)

```typescript
export const environment = {
  // ... other config
  referenceData: {
    defaultTTL: 3600,           // 1 hour in seconds
    globalDataTypes: [
      'stationCodes',
      'aircraftTypes',
      'alertTypes'
    ],
    enableCaching: true,
    enablePrefetch: true        // Prefetch menu data on hover
  }
};
```

## Adding New Reference Data

### For Global Data

1. Add data type to `ReferenceDataType` enum in `reference-data.models.ts`
2. Add to `globalDataTypes` in `environment.ts`
3. Backend provides data via `/api/reference-data/global/:dataType`
4. Use in any component via `getGlobalData(dataType)`

### For Menu-Specific Data

1. Define menu ID (e.g., `'flight-alerts'`)
2. Define data types for that menu (e.g., `'alertMessageTypes'`)
3. Backend provides data via `/api/reference-data/menu/flight-alerts/alertMessageTypes`
4. Use in component via `getMenuData('flight-alerts', 'alertMessageTypes')`

## Future Implementation Guide

When creating a new menu item that needs reference data:

### Step 1: Identify Data Requirements

```typescript
// Example: Flight Alerts menu
const menuId = 'flight-alerts';
const dataNeeded = {
  menuSpecific: ['alertMessageTypes', 'severityLevels'],
  globalReused: ['stationCodes', 'aircraftTypes']
};
```

### Step 2: Update Component

```typescript
export class FlightAlertsComponent implements OnInit {
  // Menu-specific data
  alertMessageTypes$: Observable<ReferenceDataItem[]>;
  severityLevels$: Observable<ReferenceDataItem[]>;
  
  // Global data (already loaded)
  stationCodes$: Observable<ReferenceDataItem[]>;
  aircraftTypes$: Observable<ReferenceDataItem[]>;

  constructor(private refDataService: ReferenceDataService) {}

  ngOnInit() {
    // Load menu-specific data
    this.alertMessageTypes$ = this.refDataService.getMenuData(
      'flight-alerts',
      'alertMessageTypes'
    );
    this.severityLevels$ = this.refDataService.getMenuData(
      'flight-alerts',
      'severityLevels'
    );
    
    // Access already-loaded global data
    this.stationCodes$ = this.refDataService.getGlobalData('stationCodes');
    this.aircraftTypes$ = this.refDataService.getGlobalData('aircraftTypes');
  }
}
```

### Step 3: Add Mock Backend Data

```typescript
// In mock-backend.interceptor.ts
if (url.includes('/api/reference-data/menu/flight-alerts')) {
  return of(new HttpResponse({
    status: 200,
    body: {
      success: true,
      data: {
        items: [
          { value: 'ALERT001', label: 'Critical Alert', metadata: {...} },
          // ... more items
        ]
      },
      meta: {
        dataType: 'alertMessageTypes',
        scope: 'flight-alerts',
        timestamp: new Date().toISOString(),
        ttl: 3600
      }
    }
  }));
}
```

### Step 4: Use in Template

```html
<mat-select formControlName="alertMessageType">
  <mat-option *ngFor="let type of alertMessageTypes$ | async" [value]="type.value">
    {{ type.label }}
  </mat-option>
</mat-select>
```

## Best Practices

1. **Always use Observables**: Never subscribe in components unless absolutely necessary; use `async` pipe
2. **Leverage Global Data**: Use global reference data when the same data is needed across multiple menus
3. **Cache Keys**: Follow naming convention `scope:dataType`
4. **Error Handling**: Service handles errors gracefully and returns empty arrays
5. **Loading States**: Use loading spinners while data is being fetched
6. **Type Safety**: Always use proper interfaces for reference data items

## Migration Checklist

When migrating existing hardcoded data to this system:

- [ ] Identify all hardcoded dropdown/lookup data in the component
- [ ] Determine if data is global or menu-specific
- [ ] Add data type to appropriate enum
- [ ] Create mock backend endpoint
- [ ] Update component to use ReferenceDataService
- [ ] Replace hardcoded arrays with Observable streams
- [ ] Update template to use async pipe
- [ ] Test caching and refresh functionality
- [ ] Remove hardcoded data from component

## Performance Considerations

- **Startup Time**: Only critical global data loaded at startup
- **Lazy Loading**: Menu-specific data loaded only when accessed
- **Memory Usage**: Cache stores data in memory; monitor for large datasets
- **Network Efficiency**: Single request per data type, cached locally
- **Reactive Updates**: Components automatically receive updates when data refreshes

## Testing Strategy

1. **Unit Tests**: Test service caching logic, TTL expiration
2. **Integration Tests**: Test APP_INITIALIZER, cache population
3. **E2E Tests**: Verify dropdowns populate correctly from cached data
4. **Performance Tests**: Measure startup time with global data loading

## Troubleshooting

### Data Not Loading

1. Check browser network tab for API calls
2. Verify mock backend interceptor is matching URL pattern
3. Check console for service errors
4. Verify cache key matches expected format

### Stale Data

1. Check TTL configuration in environment
2. Use refresh methods to force reload
3. Verify backend returns updated timestamp

### Performance Issues

1. Reduce number of global data types loaded at startup
2. Increase TTL for rarely-changing data
3. Consider pagination for very large datasets

## Version History

- **v1.0** (2025-12-23): Initial architecture design and implementation
