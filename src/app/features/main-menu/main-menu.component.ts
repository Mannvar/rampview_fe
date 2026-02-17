import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { User } from '../../core/models/auth.models';
import { UserPreferencesService, QuickAccessCard } from '../../core/services/user-preferences.service';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { NavItem, NavSubItem } from '../../shared/components/app-toolbar/app-toolbar.component';

interface SubMenuItem {
  title: string;
  description: string;
  icon: string;
  route: string;
  permission: keyof User['permissions'];
}

interface MainMenuItem {
  title: string;
  description: string;
  icon: string;
  subItems?: SubMenuItem[];
  route?: string;
  permission?: keyof User['permissions'];
}

@Component({
  selector: 'app-main-menu',
  templateUrl: './main-menu.component.html',
  styleUrls: ['./main-menu.component.scss']
})
export class MainMenuComponent implements OnInit {
  currentUser: User | null = null;
  mainMenuItems: MainMenuItem[] = [];
  toolbarNavItems: NavItem[] = [];
  selectedMenu: MainMenuItem | null = null;
  selectedReport: SubMenuItem | null = null;
  quickAccessCards: QuickAccessCard[] = [];
  isConfiguringCards = false;
  availableCards: QuickAccessCard[] = [];
  configBackup: QuickAccessCard[] = [];

  constructor(
    private authService: AuthService,
    private router: Router,
    private userPreferencesService: UserPreferencesService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUserValue;
    this.initializeMenuItems();
    this.buildToolbarNavItems();
    this.loadQuickAccessCards();
  }

  loadQuickAccessCards(): void {
    let cards = this.userPreferencesService.getQuickAccessCards();
    
    // If no saved preferences, create default configuration
    if (!cards || cards.length === 0) {
      cards = this.getDefaultQuickAccessCards();
      this.userPreferencesService.saveQuickAccessCards(cards);
    } else {
      // Update categories for existing cards to ensure they match current menu structure
      cards = this.updateCardCategories(cards);
    }
    
    this.quickAccessCards = cards;
  }

  updateCardCategories(cards: QuickAccessCard[]): QuickAccessCard[] {
    return cards.map(card => {
      // Find the correct category from menu items
      let correctCategory = card.category;
      
      this.mainMenuItems.forEach(mainItem => {
        if (mainItem.subItems) {
          const subItem = mainItem.subItems.find(si => si.route === card.route);
          if (subItem) {
            correctCategory = mainItem.title;
          }
        } else if (mainItem.route === card.route) {
          correctCategory = mainItem.title;
        }
      });
      
      return { ...card, category: correctCategory };
    });
  }

  getDefaultQuickAccessCards(): QuickAccessCard[] {
    const defaultCards: QuickAccessCard[] = [];
    let position = 0;

    // Add default cards from available menu items
    this.mainMenuItems.forEach(mainItem => {
      if (mainItem.subItems && mainItem.subItems.length > 0) {
        // Add first 2 sub-items from each category
        mainItem.subItems.slice(0, 2).forEach(subItem => {
          if (position < 12) {
            defaultCards.push({
              id: `${mainItem.title.toLowerCase().replace(/\s+/g, '-')}-${subItem.title.toLowerCase().replace(/\s+/g, '-')}`,
              title: subItem.title,
              description: subItem.description,
              icon: subItem.icon,
              route: subItem.route,
              position: position++,
              category: mainItem.title,
              isVisible: true
            });
          }
        });
      } else if (mainItem.route && position < 12) {
        // Add direct route items
        defaultCards.push({
          id: mainItem.title.toLowerCase().replace(/\s+/g, '-'),
          title: mainItem.title,
          description: mainItem.description,
          icon: mainItem.icon,
          route: mainItem.route,
          position: position++,
          category: 'Quick Access',
          isVisible: true
        });
      }
    });

    return defaultCards.slice(0, 12);
  }

  navigateToCard(card: QuickAccessCard): void {
    if (this.isConfiguringCards) {
      return; // Don't navigate in config mode
    }

    // Rampview Query navigates via router to its own page
    if (card.route === '/unified-query') {
      this.router.navigate(['/unified-query']);
      return;
    }
    
    // Find the menu item and select it
    this.mainMenuItems.forEach(mainItem => {
      if (mainItem.subItems) {
        const subItem = mainItem.subItems.find(si => si.route === card.route);
        if (subItem) {
          this.selectedMenu = mainItem;
          this.selectReport(subItem);
        }
      } else if (mainItem.route === card.route) {
        this.selectMainMenu(mainItem);
      }
    });
  }

  toggleCardConfiguration(): void {
    if (!this.isConfiguringCards) {
      // Entering config mode - backup current state
      this.configBackup = JSON.parse(JSON.stringify(this.quickAccessCards));
      this.loadAvailableCards();
    }
    this.isConfiguringCards = !this.isConfiguringCards;
  }

  loadAvailableCards(): void {
    const allCards: QuickAccessCard[] = [];
    let position = 0;

    // Collect all possible cards from menu items
    this.mainMenuItems.forEach(mainItem => {
      if (mainItem.subItems && mainItem.subItems.length > 0) {
        mainItem.subItems.forEach(subItem => {
          const cardId = `${mainItem.title.toLowerCase().replace(/\s+/g, '-')}-${subItem.title.toLowerCase().replace(/\s+/g, '-')}`;
          
          // Check if card is not already in quickAccessCards
          if (!this.quickAccessCards.find(c => c.id === cardId)) {
            allCards.push({
              id: cardId,
              title: subItem.title,
              description: subItem.description,
              icon: subItem.icon,
              route: subItem.route,
              position: position++,
              category: mainItem.title,
              isVisible: true
            });
          }
        });
      } else if (mainItem.route) {
        const cardId = mainItem.title.toLowerCase().replace(/\s+/g, '-');
        
        if (!this.quickAccessCards.find(c => c.id === cardId)) {
          allCards.push({
            id: cardId,
            title: mainItem.title,
            description: mainItem.description,
            icon: mainItem.icon,
            route: mainItem.route,
            position: position++,
            category: 'Quick Access',
            isVisible: true
          });
        }
      }
    });

    this.availableCards = allCards;
  }

  onCardDrop(event: CdkDragDrop<QuickAccessCard[]>): void {
    moveItemInArray(this.quickAccessCards, event.previousIndex, event.currentIndex);
    // Update positions
    this.quickAccessCards.forEach((card, index) => {
      card.position = index;
    });
  }

  removeCard(card: QuickAccessCard, event: Event): void {
    event.stopPropagation();
    const index = this.quickAccessCards.findIndex(c => c.id === card.id);
    if (index > -1) {
      this.quickAccessCards.splice(index, 1);
      // Update positions
      this.quickAccessCards.forEach((c, i) => {
        c.position = i;
      });
      // Add to available cards
      this.loadAvailableCards();
    }
  }

  addCard(card: QuickAccessCard, event: Event): void {
    event.stopPropagation();
    if (this.quickAccessCards.length >= 12) {
      return; // Max 12 cards
    }
    
    // Add card with next position
    const newCard = { ...card, position: this.quickAccessCards.length };
    this.quickAccessCards.push(newCard);
    
    // Remove from available cards
    this.loadAvailableCards();
  }

  saveConfiguration(): void {
    this.userPreferencesService.saveQuickAccessCards(this.quickAccessCards);
    this.isConfiguringCards = false;
    this.availableCards = [];
  }

  cancelConfiguration(): void {
    // Restore backup
    this.quickAccessCards = JSON.parse(JSON.stringify(this.configBackup));
    this.isConfiguringCards = false;
    this.availableCards = [];
  }

  initializeMenuItems(): void {
    const allMainMenuItems: MainMenuItem[] = [
      {
        title: 'Alert Query',
        description: 'Query and manage system alerts',
        icon: 'notifications',
        subItems: [
          {
            title: 'ACARS Messages',
            description: 'Query ACARS message alerts',
            icon: 'message',
            route: '/reports/acars-messages',
            permission: 'viewAcarsMessages'
          },
          {
            title: 'Aircraft',
            description: 'Query aircraft-related alerts',
            icon: 'airplanemode_active',
            route: '/reports/aircraft-alerts',
            permission: 'viewAircraftAlerts'
          },
          {
            title: 'Alert Messages',
            description: 'Query system alert messages',
            icon: 'notification_important',
            route: '/reports/alert-messages',
            permission: 'viewAlertMessages'
          },
          {
            title: 'Authorization Request Messages',
            description: 'Query authorization request messages',
            icon: 'verified_user',
            route: '/reports/authorization-request-messages',
            permission: 'viewAuthorizationRequestMessages'
          },
          {
            title: 'Flight Alerts',
            description: 'Query flight-specific alerts',
            icon: 'flight',
            route: '/reports/flight-alerts',
            permission: 'viewFlightAlerts'
          },
          {
            title: 'Flight Messages',
            description: 'Query flight messages',
            icon: 'email',
            route: '/reports/flight-messages',
            permission: 'viewFlightMessages'
          },
          {
            title: 'FOCUS Alerts',
            description: 'Query FOCUS system alerts',
            icon: 'center_focus_strong',
            route: '/reports/focus-alerts',
            permission: 'viewFocusAlerts'
          },
          {
            title: 'Station',
            description: 'Query station-related alerts',
            icon: 'location_city',
            route: '/reports/station-alerts',
            permission: 'viewStationAlerts'
          },
          {
            title: 'Switched Messages',
            description: 'Query switched messages',
            icon: 'swap_horiz',
            route: '/reports/switched-messages',
            permission: 'viewSwitchedMessages'
          }
        ]
      },
      {
        title: 'Callsign Conflicts',
        description: 'View and resolve callsign conflicts',
        icon: 'warning',
        subItems: [
          {
            title: 'Configuration',
            description: 'Configure callsign conflict settings',
            icon: 'settings',
            route: '/reports/callsign-configuration',
            permission: 'viewCallsignConfiguration'
          },
          {
            title: 'Current Alerts',
            description: 'View current callsign conflict alerts',
            icon: 'warning',
            route: '/reports/callsign-current-alerts',
            permission: 'viewCallsignCurrentAlerts'
          },
          {
            title: 'Search',
            description: 'Search callsign conflicts',
            icon: 'search',
            route: '/reports/callsign-search',
            permission: 'viewCallsignSearch'
          }
        ]
      },
      {
        title: 'Event Viewer',
        description: 'Browse and analyze ground events and delays',
        icon: 'event',
        subItems: [
          {
            title: 'Flight Events',
            description: 'View detailed flight event information with advanced filters',
            icon: 'flight_land',
            route: '/reports/flight-events-advanced',
            permission: 'viewFlightEventsAdvanced'
          },
          {
            title: 'Station Events',
            description: 'View station-specific event information',
            icon: 'location_on',
            route: '/reports/station-events',
            permission: 'viewStationEvents'
          },
          {
            title: 'Aircraft Events',
            description: 'View aircraft-specific event information',
            icon: 'airplanemode_active',
            route: '/reports/aircraft-events',
            permission: 'viewAircraftEvents'
          },
          {
            title: 'Flight Delays',
            description: 'View detailed flight delay information with advanced analytics',
            icon: 'access_time',
            route: '/reports/flight-delays-advanced',
            permission: 'viewFlightDelaysAdvanced'
          }
        ]
      },
      {
        title: 'Access Control',
        description: 'Manage access permissions for messages, alerts, and column visibility across all departments',
        icon: 'security',
        route: '/message-access-control',
        permission: 'viewMessageAccessControl'
      },
      {
        title: 'GTM',
        description: 'GTM Table Management',
        icon: 'local_shipping',
        route: '/gtm',
        permission: 'viewGtm'
      },
      {
        title: 'Rampview Query',
        description: 'Unified query across all messages, alerts, and events',
        icon: 'manage_search',
        route: '/unified-query',
        permission: 'viewUnifiedQuery'
      },
      {
        title: 'Help',
        description: 'Get help and documentation',
        icon: 'help',
        subItems: [
          {
            title: 'Icon Help',
            description: 'Reference guide for all icons used in RampView',
            icon: 'help_outline',
            route: '/help/icon-help',
            permission: 'viewIconHelp' as keyof User['permissions']
          }
        ]
      }
    ];

    // Filter and prepare menu items based on user permissions
    // AUTHENTICATION DISABLED - Show all menu items without permission filtering
    this.mainMenuItems = allMainMenuItems.map(item => {
      if (item.subItems) {
        // Show all sub-items without checking permissions
        const filteredSubItems = item.subItems; // .filter(sub => 
          // Help menu items are always visible, check permission for others
          // item.title === 'Help' || this.authService.hasPermission(sub.permission)
        // );
        return {
          title: item.title,
          description: item.description,
          icon: item.icon,
          subItems: filteredSubItems,
          route: item.route,
          permission: item.permission
        };
      }
      return item;
    }); // No filtering by permissions
    /* ORIGINAL AUTHENTICATION CODE - COMMENTED OUT
    .filter(item => {
      // Filter out items without permission or items with no visible subItems
      if (item.permission) {
        return this.authService.hasPermission(item.permission);
      }
      if (item.subItems) {
        return item.subItems.length > 0;
      }
      return true;
    });
    */
  }

  /** Build the NavItem[] for the shared toolbar from mainMenuItems */
  buildToolbarNavItems(): void {
    this.toolbarNavItems = this.mainMenuItems.map(item => {
      const navItem: NavItem = {
        title: item.title,
        icon: item.icon,
        route: item.route
      };
      if (item.subItems && item.subItems.length > 0) {
        navItem.subItems = item.subItems.map(sub => ({
          title: sub.title,
          icon: sub.icon,
          route: sub.route
        }));
      }
      return navItem;
    });
  }

  /** Handle toolbar nav item click (items without sub-menus) */
  onToolbarNavItemClicked(navItem: NavItem): void {
    // Find matching MainMenuItem
    const menuItem = this.mainMenuItems.find(m => m.title === navItem.title);
    if (menuItem) {
      // Rampview Query navigates via router to its own page
      if (menuItem.route === '/unified-query') {
        this.router.navigate(['/unified-query']);
        return;
      }
      this.selectMainMenu(menuItem);
    }
  }

  /** Handle toolbar nav sub-item click */
  onToolbarNavSubItemClicked(navSubItem: NavSubItem): void {
    // Find matching SubMenuItem
    for (const mainItem of this.mainMenuItems) {
      if (mainItem.subItems) {
        const subItem = mainItem.subItems.find(s => s.route === navSubItem.route);
        if (subItem) {
          this.selectReport(subItem);
          return;
        }
      }
    }
  }

  selectMainMenu(menuItem: MainMenuItem): void {
    // Only handle direct route items (like GTM)
    // For items with subItems, don't change state until a sub-item is selected
    if (menuItem.route && (!menuItem.subItems || menuItem.subItems.length === 0)) {
      this.selectedMenu = menuItem;
      this.selectedReport = {
        title: menuItem.title,
        description: menuItem.description,
        icon: menuItem.icon,
        route: menuItem.route,
        permission: menuItem.permission!
      };
    }
  }

  selectReport(report: SubMenuItem): void {
    // Find which main menu item contains this report
    const parentMenu = this.mainMenuItems.find(item => 
      item.subItems?.some(subItem => subItem.route === report.route)
    );
    
    // Update both menu and report selection
    if (parentMenu) {
      this.selectedMenu = parentMenu;
    }
    this.selectedReport = report;
  }

  backToMainMenu(): void {
    this.selectedMenu = null;
    this.selectedReport = null;
  }

  logout(): void {
    // AUTHENTICATION DISABLED - Just navigate to main menu instead of logging out
    this.router.navigate(['/main-menu']);

    /* ORIGINAL AUTHENTICATION CODE - COMMENTED OUT
    this.authService.logout();
    */
  }

  get userName(): string {
    if (!this.currentUser) return '';
    return `${this.currentUser.firstName || ''} ${this.currentUser.lastName || ''}`.trim() 
      || this.currentUser.username;
  }
}
