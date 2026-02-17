import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';

export interface NavItem {
  title: string;
  icon: string;
  route?: string;
  subItems?: NavSubItem[];
}

export interface NavSubItem {
  title: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-toolbar',
  standalone: true,
  imports: [
    CommonModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatDividerModule
  ],
  templateUrl: './app-toolbar.component.html',
  styleUrls: ['./app-toolbar.component.scss']
})
export class AppToolbarComponent {
  /** Navigation items displayed in the toolbar */
  @Input() navItems: NavItem[] = [];

  /** User display name */
  @Input() userName: string = '';

  /** Employee ID for user menu */
  @Input() employeeId: string = '';

  /** Whether to show the configure frontpage option */
  @Input() showConfigureOption: boolean = true;

  /** Emitted when the logo/home area is clicked */
  @Output() homeClicked = new EventEmitter<void>();

  /** Emitted when a nav item (without sub-items) is clicked */
  @Output() navItemClicked = new EventEmitter<NavItem>();

  /** Emitted when a nav sub-item is clicked */
  @Output() navSubItemClicked = new EventEmitter<NavSubItem>();

  /** Emitted when "Configure Frontpage" is clicked */
  @Output() configureClicked = new EventEmitter<void>();

  /** Emitted when logout is clicked */
  @Output() logoutClicked = new EventEmitter<void>();

  onHomeClick(): void {
    this.homeClicked.emit();
  }

  onNavItemClick(item: NavItem): void {
    if (!item.subItems || item.subItems.length === 0) {
      this.navItemClicked.emit(item);
    }
  }

  onNavSubItemClick(subItem: NavSubItem): void {
    this.navSubItemClicked.emit(subItem);
  }
}
