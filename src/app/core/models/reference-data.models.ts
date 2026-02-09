/**
 * Reference Data Models
 * 
 * Defines interfaces and types for the reference data caching system.
 * Reference data includes dropdown options, lookup values, and other
 * configuration data loaded from the backend.
 */

/**
 * Scope defines whether data is global (shared across app) or menu-specific
 */
export type ReferenceDataScope = 'global' | string;

/**
 * Common reference data types used across the application
 */
export enum GlobalDataType {
  STATION_CODES = 'stationCodes',
  AIRCRAFT_TYPES = 'aircraftTypes',
  ALERT_TYPES = 'alertTypes',
  EQUIPMENT_TYPES = 'equipmentTypes',
  FLEET_SERIES = 'fleetSeries'
}

/**
 * Menu-specific data types
 */
export enum MenuDataType {
  // ACARS Messages
  ACARS_MESSAGE_TYPES = 'messageTypes',
  
  // Flight Alerts
  FLIGHT_ALERT_TYPES = 'flightAlertTypes',
  SEVERITY_LEVELS = 'severityLevels',
  
  // Station Alerts
  STATION_ALERT_TYPES = 'stationAlertTypes',
  
  // Add more as needed
}

/**
 * Single reference data item
 */
export interface ReferenceDataItem {
  /** Unique identifier/value for the item */
  value: string;
  
  /** Display label for the item */
  label: string;
  
  /** Optional category for grouping */
  category?: string;
  
  /** Optional description for tooltips */
  description?: string;
  
  /** Whether this item is active/enabled */
  active?: boolean;
  
  /** Sort order for display */
  sortOrder?: number;
  
  /** Additional metadata specific to the item type */
  metadata?: Record<string, any>;
}

/**
 * Cache entry stored in memory
 */
export interface CacheEntry {
  /** Unique cache key (format: scope:dataType) */
  key: string;
  
  /** The actual data items */
  data: ReferenceDataItem[];
  
  /** When this data was cached */
  cachedAt: Date;
  
  /** When this cache entry expires */
  expiresAt: Date;
  
  /** Scope of the data (global or menu ID) */
  scope: ReferenceDataScope;
  
  /** Type of data */
  dataType: string;
  
  /** Whether this entry is currently being refreshed */
  refreshing?: boolean;
}

/**
 * API response metadata
 */
export interface ReferenceDataMeta {
  /** Type of data returned */
  dataType: string;
  
  /** Scope of the data */
  scope: ReferenceDataScope;
  
  /** Timestamp when data was generated on backend */
  timestamp: string;
  
  /** Time-to-live in seconds */
  ttl?: number;
  
  /** Total count of items */
  totalCount?: number;
  
  /** Version of the data (for change detection) */
  version?: string;
}

/**
 * API response for reference data
 */
export interface ReferenceDataResponse {
  success: boolean;
  data: {
    items: ReferenceDataItem[];
  };
  meta: ReferenceDataMeta;
  error?: {
    message: string;
    code?: string;
  };
}

/**
 * Batch response for multiple data types
 */
export interface ReferenceDataBatchResponse {
  success: boolean;
  data: {
    [dataType: string]: ReferenceDataItem[];
  };
  meta: {
    scope: ReferenceDataScope;
    timestamp: string;
    dataTypes: string[];
  };
  error?: {
    message: string;
    code?: string;
  };
}

/**
 * Request for refreshing specific data
 */
export interface RefreshDataRequest {
  scope: ReferenceDataScope;
  dataTypes?: string[];  // If empty, refresh all for scope
  forceRefresh?: boolean; // Ignore TTL
}

/**
 * Configuration options for reference data service
 */
export interface ReferenceDataConfig {
  /** Default TTL in seconds (default: 3600 = 1 hour) */
  defaultTTL: number;
  
  /** Whether to enable caching (default: true) */
  enableCaching: boolean;
  
  /** Whether to prefetch menu data on navigation (default: false) */
  enablePrefetch: boolean;
  
  /** Global data types to load at startup */
  globalDataTypes: string[];
  
  /** Base API URL for reference data endpoints */
  apiBaseUrl: string;
}

/**
 * Cache statistics for monitoring
 */
export interface CacheStats {
  totalEntries: number;
  globalEntries: number;
  menuEntries: number;
  totalItems: number;
  oldestEntry?: Date;
  newestEntry?: Date;
  hitRate?: number;
}

/**
 * Helper type for cache key construction
 */
export type CacheKey = `${ReferenceDataScope}:${string}`;

/**
 * Helper function to construct cache key
 */
export function buildCacheKey(scope: ReferenceDataScope, dataType: string): CacheKey {
  return `${scope}:${dataType}`;
}

/**
 * Helper function to parse cache key
 */
export function parseCacheKey(key: CacheKey): { scope: ReferenceDataScope; dataType: string } {
  const [scope, dataType] = key.split(':');
  return { scope, dataType };
}

/**
 * Helper function to check if cache entry is expired
 */
export function isCacheExpired(entry: CacheEntry): boolean {
  return new Date() > entry.expiresAt;
}

/**
 * Helper function to calculate expiration date
 */
export function calculateExpirationDate(ttlSeconds: number): Date {
  const now = new Date();
  return new Date(now.getTime() + ttlSeconds * 1000);
}
