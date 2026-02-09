# Architecture Refactoring - Shared Table Components

## Overview
This document describes the architectural refactoring to eliminate code duplication across table components by introducing shared, reusable components and services following Angular best practices.

## Problem Statement
Multiple components (GTM + 4 Event Viewer components) had ~150 lines of duplicated export logic and similar pagination setup code, totaling ~750+ lines of duplication. This made maintenance difficult and increased bundle size.

## Solution Architecture

### 1. Shared Components

#### DataTableHeaderComponent
**Location**: `src/app/shared/components/data-table-header/`

**Purpose**: Reusable header for all data tables with title, subtitle, paginator, and export functionality.

**Features**:
- Configurable title and subtitle
- Integrated MatPaginator with customizable page size options
- Export button with dropdown menu for multiple formats
- Flex layout that's responsive
- Can accept export formats as strings or ExportFormat objects

**Inputs**:
```typescript
@Input() title: string
@Input() subtitle: string
@Input() totalRecords: number
@Input() pageSizeOptions: number[]
@Input() defaultPageSize: number
@Input() showExportButton: boolean
@Input() exportFormats: string[] | ExportFormat[]
```

**Outputs**:
```typescript
@Output() exportData: EventEmitter<string>  // Emits format type
```

**Usage Example**:
```html
<app-data-table-header
  [title]="'My Table'"
  subtitle="Table description"
  [totalRecords]="totalRecords"
  [pageSizeOptions]="[5, 10, 25, 50, 100]"
  [defaultPageSize]="10"
  [showExportButton]="true"
  [exportFormats]="['csv', 'json', 'xml', 'pdf']"
  (exportData)="onExport($event)">
</app-data-table-header>
```

### 2. Shared Services

#### DataExportService
**Location**: `src/app/shared/services/data-export.service.ts`

**Purpose**: Centralized service for exporting table data in multiple formats.

**Methods**:
- `exportToCSV<T>(data, columns, filename)` - Exports data as CSV with proper escaping
- `exportToJSON<T>(data, filename)` - Exports data as formatted JSON
- `exportToXML<T>(data, columns, filename, rootElement, itemElement)` - Exports as XML
- `exportToPDF<T>(data, columns, title)` - Opens print dialog with formatted HTML

**Helper Methods**:
- `validateData(data)` - Checks for empty data
- `escapeCSV(value)` - Handles quotes and commas in CSV
- `escapeXML(value)` - Converts special characters for XML
- `escapeHTML(value)` - Prevents HTML injection
- `formatColumnName(name)` - Converts camelCase to readable format
- `downloadFile(content, filename, mimeType)` - Triggers file download
- `showSuccess(message)` - Shows success notification via MatSnackBar

**Features**:
- Generic type support for any data type
- Automatic validation
- User feedback via snackbar
- Timestamp in filenames for uniqueness
- Proper escaping for each format

### 3. Shared Directives

#### BaseTableDirective<T>
**Location**: `src/app/shared/directives/base-table.directive.ts`

**Purpose**: Abstract base class providing common functionality for components with paginated tables.

**Properties**:
```typescript
abstract paginator: MatPaginator | undefined
sort?: MatSort
dataSource: MatTableDataSource<T>
```

**Lifecycle Methods**:
- `ngAfterViewInit()` - Sets up paginator and sort connections

**Data Management Methods**:
- `updateData(data: T[])` - Updates data and reconnects paginator
- `clearData()` - Resets to empty dataset
- `getData()` - Returns current data array
- `totalRecords` - Getter for record count

**Export Methods**:
- `onExport(format: string)` - Delegates to DataExportService based on format

**Abstract Methods** (must be implemented by derived classes):
```typescript
protected abstract getExportColumns(): string[]
protected abstract getExportFilenamePrefix(): string
protected getExportTitle(): string  // Optional override
```

**Usage Pattern**:
```typescript
export class MyComponent extends BaseTableDirective<MyDataType> implements OnInit, AfterViewInit {
  @ViewChild(DataTableHeaderComponent) headerComponent!: DataTableHeaderComponent;
  
  get paginator(): MatPaginator | undefined {
    return this.headerComponent?.paginator;
  }
  
  constructor(exportService: DataExportService, /* other deps */) {
    super(exportService);
  }
  
  protected getExportColumns(): string[] {
    return ['col1', 'col2', 'col3'];
  }
  
  protected getExportFilenamePrefix(): string {
    return 'my-data';
  }
}
```

## Implementation Status

### ✅ Completed
1. **Created SharedModule** - Declares and exports DataTableHeaderComponent
2. **Imported SharedModule** into AppModule for global availability
3. **Refactored GTM Component**:
   - Extended BaseTableDirective<GtmTableRow>
   - Replaced custom header with DataTableHeaderComponent
   - Removed ~100 lines of export code
   - Implemented abstract methods for export customization
   - Used updateData() and clearData() for data management

### 🔄 In Progress
- None currently

### ⏳ Pending
4. **Refactor Event Viewer Components** (4 components):
   - Flight Events Advanced
   - Station Events  
   - Aircraft Events
   - Flight Delays Advanced
   
   Each component needs:
   - Extend BaseTableDirective
   - Add ViewChild for DataTableHeaderComponent
   - Implement paginator getter
   - Replace header HTML with `<app-data-table-header>`
   - Remove ~150 lines of export code per component
   - Implement getExportColumns() and getExportFilenamePrefix()

## Benefits

### Code Reduction
- **Before**: ~750 lines of duplicated code across 5 components
- **After**: ~50 lines per component (just abstract method implementations)
- **Savings**: ~600+ lines of code eliminated

### Maintenance
- Bug fixes in export logic benefit all components automatically
- Consistent behavior across all tables
- Single source of truth for export functionality

### Performance
- Reduced bundle size through code sharing
- Lazy-loaded service (providedIn: 'root')

### Developer Experience
- New table components can be created quickly
- Clear separation of concerns
- Type-safe with generics
- Follow Angular best practices

### User Experience
- Consistent UI/UX across all data tables
- Same export options everywhere
- Unified pagination controls

## Design Patterns Used

1. **Component Composition**: DataTableHeaderComponent composes into parent components
2. **Service Injection**: DataExportService injected where needed
3. **Directive Inheritance**: BaseTableDirective provides common behavior
4. **Template Method Pattern**: Base class defines algorithm, derived classes customize
5. **Single Responsibility**: Each class has one clear purpose
6. **DRY Principle**: Don't Repeat Yourself - shared code extracted

## File Structure
```
src/app/
├── shared/
│   ├── shared.module.ts                         # NEW - Module registration
│   ├── components/
│   │   └── data-table-header/                   # NEW - Reusable header
│   │       ├── data-table-header.component.ts
│   │       ├── data-table-header.component.html
│   │       └── data-table-header.component.scss
│   ├── services/
│   │   └── data-export.service.ts               # NEW - Export service
│   └── directives/
│       └── base-table.directive.ts              # NEW - Base class
└── features/
    ├── gtm/
    │   └── gtm.component.ts                     # REFACTORED
    └── reports/
        └── event-viewer/
            ├── flight-events-advanced/          # TODO: Refactor
            ├── station-events/                  # TODO: Refactor
            ├── aircraft-events/                 # TODO: Refactor
            └── flight-delays-advanced/          # TODO: Refactor
```

## Next Steps

1. **Refactor Flight Events Advanced Component**
2. **Refactor Station Events Component**
3. **Refactor Aircraft Events Component**
4. **Refactor Flight Delays Advanced Component**
5. **Add unit tests** for shared components and services
6. **Add JSDoc comments** to public APIs
7. **Create usage guide** for developers adding new table components

## Testing Checklist

After refactoring each component, verify:
- [ ] Table displays data correctly
- [ ] Pagination works (page size changes, navigation)
- [ ] Export to CSV produces valid file
- [ ] Export to JSON produces valid file
- [ ] Export to XML produces valid file  
- [ ] Export to PDF opens print dialog
- [ ] Empty state handled gracefully
- [ ] Loading states work correctly
- [ ] No console errors

## Migration Guide for Developers

To migrate an existing table component:

1. Import dependencies:
```typescript
import { BaseTableDirective } from '../../shared/directives/base-table.directive';
import { DataExportService } from '../../shared/services/data-export.service';
import { DataTableHeaderComponent } from '../../shared/components/data-table-header/data-table-header.component';
```

2. Extend BaseTableDirective:
```typescript
export class MyComponent extends BaseTableDirective<MyDataType> 
  implements OnInit, AfterViewInit
```

3. Add ViewChild and paginator getter:
```typescript
@ViewChild(DataTableHeaderComponent) headerComponent!: DataTableHeaderComponent;

get paginator(): MatPaginator | undefined {
  return this.headerComponent?.paginator;
}
```

4. Inject DataExportService and call super():
```typescript
constructor(
  exportService: DataExportService,
  // ... other dependencies
) {
  super(exportService);
}
```

5. Call super.ngAfterViewInit():
```typescript
override ngAfterViewInit(): void {
  super.ngAfterViewInit();
}
```

6. Replace header HTML:
```html
<app-data-table-header
  [title]="'My Title'"
  subtitle="Description"
  [totalRecords]="totalRecords"
  (exportData)="onExport($event)">
</app-data-table-header>
```

7. Implement abstract methods:
```typescript
protected getExportColumns(): string[] {
  return ['column1', 'column2', 'column3'];
}

protected getExportFilenamePrefix(): string {
  return 'my-component';
}
```

8. Replace data updates with updateData():
```typescript
// Before:
this.dataSource.data = newData;
if (this.paginator) {
  this.dataSource.paginator = this.paginator;
  this.paginator.firstPage();
}

// After:
this.updateData(newData);
```

9. Remove all export methods (exportToCSV, exportToJSON, etc.)

10. Remove export button and menu from template

That's it! The component now uses shared architecture.
