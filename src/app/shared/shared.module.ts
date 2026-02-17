import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from './material/material.module';
import { DataTableHeaderComponent } from './components/data-table-header/data-table-header.component';
import { SearchCriteriaLayoutComponent } from './components/search-criteria-layout/search-criteria-layout.component';
import { DataExportService } from './services/data-export.service';

// Import new standalone components
import { EmptyStateComponent } from './components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from './components/loading-spinner/loading-spinner.component';
import { FormErrorComponent } from './components/form-error/form-error.component';
import { BreadcrumbComponent } from './components/breadcrumb/breadcrumb.component';
import { PageHeaderComponent } from './components/page-header/page-header.component';
import { AppToolbarComponent } from './components/app-toolbar/app-toolbar.component';
import { ButtonComponent } from './components/button/button.component';
import { BadgeComponent } from './components/badge/badge.component';
import { FilterBarComponent } from './components/filter-bar/filter-bar.component';
import { SelectionSummaryComponent } from './components/selection-summary/selection-summary.component';
import { DataTableComponent } from './components/data-table/data-table.component';
import { DisplayOptionsComponent } from './components/display-options/display-options.component';
import { PriorityFilterComponent } from './components/priority-filter/priority-filter.component';
import { DateTimeRangeComponent } from './components/date-time-range/date-time-range.component';

// Import new services
import { NotificationService } from './services/notification.service';
import { FormValidationService } from './services/form-validation.service';
import { ConfirmationDialogService } from './services/confirmation-dialog.service';
import { DialogService } from './services/dialog.service';

@NgModule({
  declarations: [
    DataTableHeaderComponent,
    SearchCriteriaLayoutComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    // Import standalone components to make them available
    EmptyStateComponent,
    LoadingSpinnerComponent,
    FormErrorComponent,
    BreadcrumbComponent,
    PageHeaderComponent,
    AppToolbarComponent,
    ButtonComponent,
    BadgeComponent,
    FilterBarComponent,
    SelectionSummaryComponent,
    DataTableComponent,
    DisplayOptionsComponent,
    PriorityFilterComponent,
    DateTimeRangeComponent
  ],
  exports: [
    CommonModule,
    MaterialModule,
    DataTableHeaderComponent,
    SearchCriteriaLayoutComponent,
    // Export new standalone components
    EmptyStateComponent,
    LoadingSpinnerComponent,
    FormErrorComponent,
    BreadcrumbComponent,
    PageHeaderComponent,
    AppToolbarComponent,
    ButtonComponent,
    BadgeComponent,
    FilterBarComponent,
    SelectionSummaryComponent,
    DataTableComponent,
    DisplayOptionsComponent,
    PriorityFilterComponent,
    DateTimeRangeComponent
  ],
  providers: [
    DataExportService,
    // Provide new services
    NotificationService,
    FormValidationService,
    ConfirmationDialogService,
    DialogService
  ]
})
export class SharedModule {}
