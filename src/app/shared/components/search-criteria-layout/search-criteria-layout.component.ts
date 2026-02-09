import { Component, Input, Output, EventEmitter } from '@angular/core';
import { trigger, state, style, transition, animate } from '@angular/animations';

/**
 * Reusable search criteria layout component with two-column design:
 * - Left column: Form fields (uses ng-content projection)
 * - Right column: Action buttons stacked vertically
 * - Breadcrumbs integrated into the title area
 * 
 * This reduces vertical screen space by placing buttons beside the form.
 */
@Component({
  selector: 'app-search-criteria-layout',
  templateUrl: './search-criteria-layout.component.html',
  styleUrls: ['./search-criteria-layout.component.scss'],
  animations: [
    trigger('slideToggle', [
      state('expanded', style({
        height: '*',
        opacity: 1,
        overflow: 'visible'
      })),
      state('collapsed', style({
        height: '0',
        opacity: 0,
        overflow: 'hidden'
      })),
      transition('expanded <=> collapsed', [
        animate('300ms ease-in-out')
      ])
    ])
  ]
})
export class SearchCriteriaLayoutComponent {
  /** Title for the search criteria card */
  @Input() title: string = 'Search Criteria';
  
  /** Breadcrumb menu title (e.g., "Event Viewer") */
  @Input() breadcrumbMenu: string = '';
  
  /** Breadcrumb page title (e.g., "Flight Events Advanced") */
  @Input() breadcrumbPage: string = '';
  
  /** Whether the submit button should show a loading spinner */
  @Input() loading: boolean = false;
  
  /** Whether the submit button should be disabled */
  @Input() submitDisabled: boolean = false;
  
  /** Text for the submit button */
  @Input() submitLabel: string = 'Search';
  
  /** Text for the reset button */
  @Input() resetLabel: string = 'Reset';
  
  /** Icon for the submit button */
  @Input() submitIcon: string = 'search';
  
  /** Icon for the reset button */
  @Input() resetIcon: string = 'refresh';
  
  /** Whether to show the reset button */
  @Input() showResetButton: boolean = true;
  
  /** Whether to show display options section (enables 3-column layout) */
  @Input() hasDisplayOptions: boolean = false;
  
  /** Whether the search criteria section is collapsed */
  @Input() collapsed: boolean = false;
  
  /** Emits when submit button is clicked */
  @Output() submitClicked = new EventEmitter<void>();
  
  /** Emits when reset button is clicked */
  @Output() resetClicked = new EventEmitter<void>();
  
  /** Emits when back button is clicked */
  @Output() backClicked = new EventEmitter<void>();
  
  /** Emits when collapse state changes */
  @Output() collapsedChange = new EventEmitter<boolean>();

  onSubmit(): void {
    this.submitClicked.emit();
  }

  onReset(): void {
    this.resetClicked.emit();
  }

  onBack(): void {
    this.backClicked.emit();
  }

  toggleCollapse(): void {
    this.collapsed = !this.collapsed;
    this.collapsedChange.emit(this.collapsed);
  }
}
