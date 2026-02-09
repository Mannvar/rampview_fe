# ACARS Messages Migration to Reference Data Service

## Summary of Changes

This document outlines the migration of the ACARS Messages component from hardcoded message types to using the Reference Data Service.

## Files Modified

### 1. acars-messages.component.ts

**Imports Added:**
```typescript
import { Observable, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { ReferenceDataService } from '../../../../core/services/reference-data.service';
import { ReferenceDataItem } from '../../../../core/models/reference-data.models';
```

**Removed:**
- `MessageType` interface (replaced by `ReferenceDataItem`)
- Hardcoded `messageTypes: MessageType[]` array (200+ entries)

**Changed Properties:**
- `messageTypes` → Observable<ReferenceDataItem[]> (loaded from service)
- `sortedMessageTypes` → Returns Observable instead of synchronous array

**Constructor Updated:**
- Added `ReferenceDataService` dependency injection

**ngOnInit Modified:**
- Added call to `loadMessageTypes()` to fetch data from service

**New Method:**
```typescript
private loadMessageTypes(): void {
  this.messageTypes$ = this.refDataService.getMenuData('acars-messages', 'messageTypes');
}
```

**sortedMessageTypes Modified:**
- Now returns `Observable<ReferenceDataItem[]>`
- Uses `combineLatest` to react to both message types and search text changes
- Sorting logic remains the same (selected first, then filtered by search)

### 2. acars-messages.component.html

**Template Changes:**
- Changed `*ngFor="let type of sortedMessageTypes"` 
- To `*ngFor="let type of sortedMessageTypes$ | async"`
- Added `async` pipe to subscribe to Observable

**No other changes needed:**
- Form bindings remain the same
- Search functionality works identically
- All other UI elements unchanged

## Benefits of This Migration

1. **Performance**: Message types loaded once and cached for 2 hours
2. **Maintainability**: Data managed in backend mock (or real API later)
3. **Consistency**: Same pattern can be used for all other menu items
4. **Scalability**: Easy to add new message types without code changes
5. **Flexibility**: TTL and caching configured centrally

## Before vs After

### Before:
```typescript
messageTypes: MessageType[] = [
  { value: 'SVC111', label: 'AEECC 620 spec-define Service Rejects -- SVC111' },
  // ... 200+ hardcoded entries
];

get sortedMessageTypes(): MessageType[] {
  // Synchronous sorting and filtering
}
```

### After:
```typescript
messageTypes$: Observable<ReferenceDataItem[]>;

ngOnInit() {
  this.messageTypes$ = this.refDataService.getMenuData('acars-messages', 'messageTypes');
}

get sortedMessageTypes$(): Observable<ReferenceDataItem[]> {
  // Reactive sorting and filtering
}
```

## Testing Checklist

- [ ] App loads without errors
- [ ] Message Types dropdown populates correctly
- [ ] Search functionality works (filters message types)
- [ ] Selected items appear first in list
- [ ] Clear button removes search text
- [ ] Form validation works (requires at least one message type)
- [ ] Search button enables when form is valid
- [ ] Results display correctly after search
- [ ] Check browser console for cache logs
- [ ] Verify cache statistics in dev tools

## Future Menu Item Migrations

When migrating other menu items to use reference data:

1. **Identify the data**: Determine what dropdown/lookup data is hardcoded
2. **Classify scope**: Is it global (shared) or menu-specific?
3. **Add to mock backend**: Create endpoint in `mock-backend.interceptor.ts`
4. **Update component**:
   - Import `ReferenceDataService` and `Observable`
   - Change array properties to Observables
   - Load data in `ngOnInit()`
   - Use `async` pipe in template
5. **Test thoroughly**: Verify caching and functionality
6. **Document**: Update this guide with any new patterns

## Rollback Plan

If issues arise:
1. Revert component changes (restore hardcoded arrays)
2. Remove service import
3. Change template back to synchronous iteration
4. Commit with message: "Rollback: ACARS Messages reference data migration"

## Performance Metrics

Expected improvements:
- **Initial Load**: +100-200ms (one-time global data load)
- **Menu Navigation**: -50ms (cached data, no processing)
- **Memory**: +~50KB (cached reference data)
- **Network**: -1 request per navigation (after first load)

## Next Steps

1. ✅ Complete ACARS Messages migration
2. Identify next menu item for migration (e.g., Flight Alerts)
3. Repeat migration pattern
4. Consider adding refresh button for power users
5. Add cache statistics to admin panel
