import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError, of, forkJoin } from 'rxjs';
import { map, catchError, tap, shareReplay, switchMap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  ReferenceDataItem,
  ReferenceDataResponse,
  ReferenceDataBatchResponse,
  CacheEntry,
  ReferenceDataScope,
  ReferenceDataConfig,
  CacheStats,
  buildCacheKey,
  isCacheExpired,
  calculateExpirationDate,
  GlobalDataType
} from '../models/reference-data.models';

/**
 * Reference Data Service
 * 
 * Manages loading, caching, and retrieval of reference data from the backend.
 * Supports both global (application-wide) and menu-specific reference data.
 * 
 * Features:
 * - In-memory caching with TTL
 * - Lazy loading for menu-specific data
 * - Eager loading for global data via APP_INITIALIZER
 * - Automatic cache expiration and refresh
 * - Type-safe access to reference data
 * 
 * @example
 * // In component
 * constructor(private refDataService: ReferenceDataService) {}
 * 
 * ngOnInit() {
 *   // Get global data (already loaded)
 *   this.stationCodes$ = this.refDataService.getGlobalData('stationCodes');
 *   
 *   // Get menu-specific data (loads on demand)
 *   this.messageTypes$ = this.refDataService.getMenuData('acars-messages', 'messageTypes');
 * }
 */
@Injectable({
  providedIn: 'root'
})
export class ReferenceDataService {
  private cache = new Map<string, BehaviorSubject<CacheEntry | null>>();
  private config: ReferenceDataConfig;
  private loadingGlobal = false;

  constructor(private http: HttpClient) {
    this.config = {
      defaultTTL: environment.referenceData?.defaultTTL || 3600,
      enableCaching: environment.referenceData?.enableCaching !== false,
      enablePrefetch: environment.referenceData?.enablePrefetch || false,
      globalDataTypes: environment.referenceData?.globalDataTypes || [
        GlobalDataType.STATION_CODES,
        GlobalDataType.AIRCRAFT_TYPES,
        GlobalDataType.ALERT_TYPES
      ],
      apiBaseUrl: environment.apiUrl || '/api'
    };
    
    // Don't cleanup expired entries on initialization - keep them for graceful degradation
    // this.cleanupExpiredStorage();
  }

  /**
   * Get cache entry from localStorage
   */
  private getCacheFromStorage(cacheKey: string): CacheEntry | null {
    if (!this.config.enableCaching) {
      return null;
    }

    try {
      const storageKey = `ref-data:${cacheKey}`;
      const cached = localStorage.getItem(storageKey);
      
      if (!cached) {
        return null;
      }
      
      const entry: CacheEntry = JSON.parse(cached);
      
      // Convert date strings back to Date objects
      entry.cachedAt = new Date(entry.cachedAt);
      entry.expiresAt = new Date(entry.expiresAt);
      
      // Return entry even if expired - let getData() handle expiration logic
      // This ensures cache remains available until successfully refreshed
      const status = isCacheExpired(entry) ? 'expired' : 'valid';
      console.log(`[ReferenceDataService] Restored from localStorage: ${cacheKey} (${status})`);
      return entry;
    } catch (error) {
      console.error('[ReferenceDataService] Failed to read from localStorage:', error);
      return null;
    }
  }

  /**
   * Save cache entry to localStorage
   */
  private saveCacheToStorage(cacheKey: string, entry: CacheEntry): void {
    if (!this.config.enableCaching) {
      return;
    }

    const storageKey = `ref-data:${cacheKey}`;
    
    try {
      localStorage.setItem(storageKey, JSON.stringify(entry));
    } catch (error) {
      console.error('[ReferenceDataService] Failed to save to localStorage:', error);
      
      // Handle quota exceeded - try to cleanup and retry
      if (error instanceof DOMException && error.name === 'QuotaExceededError') {
        console.warn('[ReferenceDataService] localStorage quota exceeded, cleaning up old entries...');
        this.cleanupExpiredStorage();
        
        // Try one more time after cleanup
        try {
          localStorage.setItem(storageKey, JSON.stringify(entry));
        } catch (retryError) {
          console.error('[ReferenceDataService] Still unable to save to localStorage after cleanup');
        }
      }
    }
  }

  /**
   * Remove cache entry from localStorage
   */
  private removeCacheFromStorage(cacheKey: string): void {
    try {
      const storageKey = `ref-data:${cacheKey}`;
      localStorage.removeItem(storageKey);
    } catch (error) {
      console.error('[ReferenceDataService] Failed to remove from localStorage:', error);
    }
  }

  /**
   * Cleanup expired entries from localStorage
   */
  private cleanupExpiredStorage(): void {
    try {
      const now = new Date();
      const keysToRemove: string[] = [];
      
      // Find all reference data keys
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('ref-data:')) {
          try {
            const cached = localStorage.getItem(key);
            if (cached) {
              const entry = JSON.parse(cached);
              if (new Date(entry.expiresAt) < now) {
                keysToRemove.push(key);
              }
            }
          } catch (error) {
            // Invalid entry, mark for removal
            keysToRemove.push(key);
          }
        }
      }
      
      // Remove expired entries
      keysToRemove.forEach(key => localStorage.removeItem(key));
      
      if (keysToRemove.length > 0) {
        console.log(`[ReferenceDataService] Cleaned up ${keysToRemove.length} expired entries from localStorage`);
      }
    } catch (error) {
      console.error('[ReferenceDataService] Failed to cleanup localStorage:', error);
    }
  }

  /**
   * Load all global reference data
   * Called by APP_INITIALIZER during application startup
   */
  loadGlobalData(): Observable<boolean> {
    if (this.loadingGlobal) {
      return of(true);
    }

    this.loadingGlobal = true;
    console.log('[ReferenceDataService] Loading global reference data...');

    // Create observables for each global data type
    const requests = this.config.globalDataTypes.map(dataType =>
      this.fetchData('global', dataType).pipe(
        catchError(error => {
          console.error(`[ReferenceDataService] Failed to load global data: ${dataType}`, error);
          return of([]);
        })
      )
    );

    return forkJoin(requests).pipe(
      map(results => {
        console.log(`[ReferenceDataService] Loaded ${results.length} global data types`);
        this.loadingGlobal = false;
        return true;
      }),
      catchError(error => {
        console.error('[ReferenceDataService] Failed to load global data', error);
        this.loadingGlobal = false;
        return of(false);
      })
    );
  }

  /**
   * Get global reference data
   * Returns cached data immediately if available
   */
  getGlobalData(dataType: string): Observable<ReferenceDataItem[]> {
    return this.getData('global', dataType);
  }

  /**
   * Get menu-specific reference data
   * Loads on first request and caches for subsequent requests
   */
  getMenuData(menuId: string, dataType: string): Observable<ReferenceDataItem[]> {
    return this.getData(menuId, dataType);
  }

  /**
   * Get reference data (generic method)
   */
  private getData(scope: ReferenceDataScope, dataType: string): Observable<ReferenceDataItem[]> {
    const cacheKey = buildCacheKey(scope, dataType);
    
    // Get or create cache entry subject
    if (!this.cache.has(cacheKey)) {
      this.cache.set(cacheKey, new BehaviorSubject<CacheEntry | null>(null));
    }

    const cacheSubject = this.cache.get(cacheKey)!;
    let cachedEntry = cacheSubject.value;

    // If not in memory, try to restore from localStorage (even if expired)
    if (!cachedEntry) {
      const storedEntry = this.getCacheFromStorage(cacheKey);
      if (storedEntry) {
        cachedEntry = storedEntry;
        cacheSubject.next(cachedEntry);
      }
    }

    // If we have valid (non-expired) cached data, return it
    if (cachedEntry && !isCacheExpired(cachedEntry) && !cachedEntry.refreshing) {
      return of(cachedEntry.data);
    }

    // If we have expired data but no ongoing refresh, return it and start background refresh
    if (cachedEntry && isCacheExpired(cachedEntry) && !cachedEntry.refreshing) {
      console.log(`[ReferenceDataService] Using expired cache for ${cacheKey}, refreshing in background`);
      // Mark as refreshing before starting fetch
      cachedEntry.refreshing = true;
      cacheSubject.next(cachedEntry);
      
      // Start background refresh (don't wait for it)
      // On success, cache will be updated. On error, handleError will keep stale data
      this.fetchData(scope, dataType).subscribe({
        next: () => console.log(`[ReferenceDataService] Background refresh completed for ${cacheKey}`),
        error: (err) => console.warn(`[ReferenceDataService] Background refresh failed for ${cacheKey}, keeping stale cache`, err)
      });
      
      // Return stale data immediately
      return of(cachedEntry.data);
    }

    // If currently refreshing, wait for it
    if (cachedEntry?.refreshing) {
      return cacheSubject.asObservable().pipe(
        switchMap(entry => entry ? of(entry.data) : of([])),
        shareReplay(1)
      );
    }

    // Mark as refreshing and fetch data
    if (cachedEntry) {
      cachedEntry.refreshing = true;
      cacheSubject.next(cachedEntry);
    }

    return this.fetchData(scope, dataType);
  }

  /**
   * Fetch data from backend and update cache
   */
  private fetchData(scope: ReferenceDataScope, dataType: string): Observable<ReferenceDataItem[]> {
    const cacheKey = buildCacheKey(scope, dataType);
    const url = this.buildApiUrl(scope, dataType);

    console.log(`[ReferenceDataService] Fetching: ${cacheKey} from ${url}`);

    // Ensure cache entry exists before fetching
    if (!this.cache.has(cacheKey)) {
      this.cache.set(cacheKey, new BehaviorSubject<CacheEntry | null>(null));
    }

    return this.http.get<ReferenceDataResponse>(url).pipe(
      map(response => {
        if (!response.success) {
          throw new Error(response.error?.message || 'Failed to load reference data');
        }
        return response;
      }),
      tap(response => {
        // Update cache
        const ttl = response.meta?.ttl || this.config.defaultTTL;
        const cacheEntry: CacheEntry = {
          key: cacheKey,
          data: response.data.items,
          cachedAt: new Date(),
          expiresAt: calculateExpirationDate(ttl),
          scope,
          dataType,
          refreshing: false
        };

        const cacheSubject = this.cache.get(cacheKey)!;
        cacheSubject.next(cacheEntry);
        
        // Save to localStorage for persistence
        this.saveCacheToStorage(cacheKey, cacheEntry);

        console.log(`[ReferenceDataService] Cached: ${cacheKey} (${response.data.items.length} items, TTL: ${ttl}s)`);
      }),
      map(response => response.data.items),
      catchError(error => this.handleError(error, cacheKey))
    );
  }

  /**
   * Refresh specific data (ignores TTL)
   */
  refreshData(scope: ReferenceDataScope, dataType: string): Observable<ReferenceDataItem[]> {
    const cacheKey = buildCacheKey(scope, dataType);
    console.log(`[ReferenceDataService] Force refresh: ${cacheKey}`);
    
    // Remove from both caches to force reload
    const cacheSubject = this.cache.get(cacheKey);
    if (cacheSubject) {
      cacheSubject.next(null);
    }
    this.removeCacheFromStorage(cacheKey);

    return this.fetchData(scope, dataType);
  }

  /**
   * Refresh all global data
   */
  refreshGlobalData(): Observable<boolean> {
    console.log('[ReferenceDataService] Refreshing all global data...');
    
    const requests = this.config.globalDataTypes.map(dataType =>
      this.refreshData('global', dataType)
    );

    return forkJoin(requests).pipe(
      map(() => true),
      catchError(() => of(false))
    );
  }

  /**
   * Refresh all data for a specific menu
   */
  refreshMenuData(menuId: string): Observable<boolean> {
    console.log(`[ReferenceDataService] Refreshing all data for menu: ${menuId}`);
    
    // Get all cache entries for this menu
    const menuEntries = Array.from(this.cache.keys())
      .filter(key => key.startsWith(`${menuId}:`));

    if (menuEntries.length === 0) {
      return of(true);
    }

    const requests = menuEntries.map(key => {
      const [scope, dataType] = key.split(':');
      return this.refreshData(scope, dataType);
    });

    return forkJoin(requests).pipe(
      map(() => true),
      catchError(() => of(false))
    );
  }

  /**
   * Clear all cache (both memory and localStorage)
   */
  clearCache(): void {
    console.log('[ReferenceDataService] Clearing all cache...');
    
    // Clear in-memory cache
    this.cache.clear();
    
    // Clear localStorage cache
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('ref-data:')) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(key => localStorage.removeItem(key));
      console.log(`[ReferenceDataService] Cleared ${keysToRemove.length} entries from localStorage`);
    } catch (error) {
      console.error('[ReferenceDataService] Failed to clear localStorage:', error);
    }
  }

  /**
   * Clear cache for specific scope (both memory and localStorage)
   */
  clearScopeCache(scope: ReferenceDataScope): void {
    console.log(`[ReferenceDataService] Clearing cache for scope: ${scope}`);
    
    // Clear from in-memory cache
    const keysToRemove = Array.from(this.cache.keys())
      .filter(key => key.startsWith(`${scope}:`));
    
    keysToRemove.forEach(key => {
      this.cache.delete(key);
      this.removeCacheFromStorage(key);
    });
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): CacheStats {
    const entries = Array.from(this.cache.values())
      .map(subject => subject.value)
      .filter((entry): entry is CacheEntry => entry !== null);

    const globalEntries = entries.filter(e => e.scope === 'global').length;
    const menuEntries = entries.filter(e => e.scope !== 'global').length;
    const totalItems = entries.reduce((sum, e) => sum + e.data.length, 0);

    const dates = entries.map(e => e.cachedAt);
    const oldestEntry = dates.length > 0 ? new Date(Math.min(...dates.map(d => d.getTime()))) : undefined;
    const newestEntry = dates.length > 0 ? new Date(Math.max(...dates.map(d => d.getTime()))) : undefined;

    return {
      totalEntries: entries.length,
      globalEntries,
      menuEntries,
      totalItems,
      oldestEntry,
      newestEntry
    };
  }

  /**
   * Check if data is cached
   */
  isCached(scope: ReferenceDataScope, dataType: string): boolean {
    const cacheKey = buildCacheKey(scope, dataType);
    const cacheSubject = this.cache.get(cacheKey);
    
    if (!cacheSubject) {
      return false;
    }

    const entry = cacheSubject.value;
    return entry !== null && !isCacheExpired(entry);
  }

  /**
   * Prefetch menu data (for optimization)
   */
  prefetchMenuData(menuId: string, dataTypes: string[]): void {
    if (!this.config.enablePrefetch) {
      return;
    }

    console.log(`[ReferenceDataService] Prefetching data for menu: ${menuId}`);
    
    dataTypes.forEach(dataType => {
      if (!this.isCached(menuId, dataType)) {
        this.getMenuData(menuId, dataType).subscribe();
      }
    });
  }

  /**
   * Build API URL for data request
   */
  private buildApiUrl(scope: ReferenceDataScope, dataType: string): string {
    if (scope === 'global') {
      return `${this.config.apiBaseUrl}/reference-data/global/${dataType}`;
    } else {
      return `${this.config.apiBaseUrl}/reference-data/menu/${scope}/${dataType}`;
    }
  }

  /**
   * Handle HTTP errors
   */
  private handleError(error: HttpErrorResponse, cacheKey: string): Observable<ReferenceDataItem[]> {
    console.error(`[ReferenceDataService] Error loading ${cacheKey}:`, error);

    // Mark as not refreshing
    const cacheSubject = this.cache.get(cacheKey);
    if (cacheSubject?.value) {
      cacheSubject.value.refreshing = false;
      cacheSubject.next(cacheSubject.value);
    }

    // Try to return stale cache (from memory first, then localStorage) with graceful degradation
    let storedEntry = cacheSubject?.value;
    if (!storedEntry) {
      // Try localStorage - getCacheFromStorage now returns expired entries too
      const fromStorage = this.getCacheFromStorage(cacheKey);
      if (fromStorage) {
        storedEntry = fromStorage;
        // Restore to memory cache
        if (cacheSubject) {
          cacheSubject.next(storedEntry);
        }
      }
    }
    
    if (storedEntry) {
      console.warn(`[ReferenceDataService] Using stale cache for ${cacheKey} due to API error (age: ${Math.round((Date.now() - storedEntry.cachedAt.getTime()) / 1000)}s)`);
      
      // Extend TTL on stale data to keep it longer when API fails
      // This prevents data from being removed if the API continues to fail
      const extendedTTL = 7200; // 2 hours
      storedEntry.expiresAt = calculateExpirationDate(extendedTTL);
      storedEntry.refreshing = false;
      
      // Update both memory and localStorage with extended TTL
      if (cacheSubject) {
        cacheSubject.next(storedEntry);
      }
      this.saveCacheToStorage(cacheKey, storedEntry);
      
      console.log(`[ReferenceDataService] Extended TTL for ${cacheKey} by ${extendedTTL}s due to API failure`);
      return of(storedEntry.data);
    }

    // Return empty array instead of error to prevent UI breaks
    console.warn(`[ReferenceDataService] No cache available for ${cacheKey}, returning empty array`);
    return of([]);
  }
}
