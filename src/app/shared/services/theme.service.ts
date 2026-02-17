import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { EnvironmentService } from './environment.service';

/**
 * Available theme options
 */
export type Theme = 'light' | 'dark' | 'auto';

/**
 * Theme configuration with CSS custom properties
 */
export interface ThemeConfig {
  name: Theme;
  properties: ThemeProperties;
}

/**
 * CSS custom properties for theming
 */
export interface ThemeProperties {
  // Primary colors
  '--primary-color': string;
  '--primary-light': string;
  '--primary-dark': string;
  '--primary-contrast': string;

  // Accent colors
  '--accent-color': string;
  '--accent-light': string;
  '--accent-dark': string;
  '--accent-contrast': string;

  // Warn colors
  '--warn-color': string;
  '--warn-light': string;
  '--warn-dark': string;

  // Background colors
  '--background-color': string;
  '--surface-color': string;
  '--card-background': string;

  // Text colors
  '--text-primary': string;
  '--text-secondary': string;
  '--text-disabled': string;
  '--text-hint': string;

  // Border colors
  '--border-color': string;
  '--divider-color': string;

  // Status colors
  '--success-color': string;
  '--error-color': string;
  '--warning-color': string;
  '--info-color': string;

  // Shadows
  '--shadow-sm': string;
  '--shadow-md': string;
  '--shadow-lg': string;
}

/**
 * ThemeService - Manages application themes with CSS custom properties
 * 
 * Features:
 * - Light/Dark/Auto theme support
 * - Persists theme preference to localStorage
 * - Detects system theme preference
 * - Dynamic theme switching at runtime
 * - CSS custom properties for easy customization
 * 
 * @example
 * ```typescript
 * constructor(private themeService: ThemeService) {}
 * 
 * ngOnInit() {
 *   // Get current theme
 *   this.themeService.theme$.subscribe(theme => {
 *     console.log('Current theme:', theme);
 *   });
 * 
 *   // Switch theme
 *   this.themeService.setTheme('dark');
 * 
 *   // Toggle between light/dark
 *   this.themeService.toggleTheme();
 * }
 * ```
 */
@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly STORAGE_KEY = 'app-theme';
  private readonly themeSubject = new BehaviorSubject<Theme>(this.getInitialTheme());

  /**
   * Observable of current theme
   */
  public readonly theme$: Observable<Theme> = this.themeSubject.asObservable();

  /**
   * Light theme configuration
   */
  private readonly lightTheme: ThemeProperties = {
    '--primary-color': '#1976d2',
    '--primary-light': '#63a4ff',
    '--primary-dark': '#004ba0',
    '--primary-contrast': '#ffffff',

    '--accent-color': '#ff4081',
    '--accent-light': '#ff79b0',
    '--accent-dark': '#c60055',
    '--accent-contrast': '#ffffff',

    '--warn-color': '#f44336',
    '--warn-light': '#ff7961',
    '--warn-dark': '#ba000d',

    '--background-color': '#fafafa',
    '--surface-color': '#ffffff',
    '--card-background': '#ffffff',

    '--text-primary': 'rgba(0, 0, 0, 0.87)',
    '--text-secondary': 'rgba(0, 0, 0, 0.54)',
    '--text-disabled': 'rgba(0, 0, 0, 0.38)',
    '--text-hint': 'rgba(0, 0, 0, 0.38)',

    '--border-color': 'rgba(0, 0, 0, 0.12)',
    '--divider-color': 'rgba(0, 0, 0, 0.12)',

    '--success-color': '#4caf50',
    '--error-color': '#f44336',
    '--warning-color': '#ff9800',
    '--info-color': '#2196f3',

    '--shadow-sm': '0 1px 3px rgba(0, 0, 0, 0.12)',
    '--shadow-md': '0 4px 6px rgba(0, 0, 0, 0.16)',
    '--shadow-lg': '0 10px 20px rgba(0, 0, 0, 0.19)'
  };

  /**
   * Dark theme configuration
   */
  private readonly darkTheme: ThemeProperties = {
    '--primary-color': '#90caf9',
    '--primary-light': '#c3fdff',
    '--primary-dark': '#5d99c6',
    '--primary-contrast': '#000000',

    '--accent-color': '#f48fb1',
    '--accent-light': '#ffc1e3',
    '--accent-dark': '#bf5f82',
    '--accent-contrast': '#000000',

    '--warn-color': '#ef5350',
    '--warn-light': '#ff867c',
    '--warn-dark': '#b61827',

    '--background-color': '#303030',
    '--surface-color': '#424242',
    '--card-background': '#424242',

    '--text-primary': 'rgba(255, 255, 255, 0.87)',
    '--text-secondary': 'rgba(255, 255, 255, 0.54)',
    '--text-disabled': 'rgba(255, 255, 255, 0.38)',
    '--text-hint': 'rgba(255, 255, 255, 0.38)',

    '--border-color': 'rgba(255, 255, 255, 0.12)',
    '--divider-color': 'rgba(255, 255, 255, 0.12)',

    '--success-color': '#66bb6a',
    '--error-color': '#ef5350',
    '--warning-color': '#ffa726',
    '--info-color': '#42a5f5',

    '--shadow-sm': '0 1px 3px rgba(0, 0, 0, 0.3)',
    '--shadow-md': '0 4px 6px rgba(0, 0, 0, 0.4)',
    '--shadow-lg': '0 10px 20px rgba(0, 0, 0, 0.5)'
  };

  constructor(private http: HttpClient,private environmentService: EnvironmentService) {
    this.initializeTheme();
    this.listenToSystemThemeChanges();
    
  }

  getAcarsMessageList(data: any): Observable<any> {
     return this.http.get<any>(this.environmentService.acarsMessageList);
  }

  /**
   * Get current theme
   */
  getCurrentTheme(): Theme {
    return this.themeSubject.value;
  }

  /**
   * Set theme and persist to localStorage
   */
  setTheme(theme: Theme): void {
    this.themeSubject.next(theme);
    localStorage.setItem(this.STORAGE_KEY, theme);
    this.applyTheme(theme);
  }

  /**
   * Toggle between light and dark themes
   */
  toggleTheme(): void {
    const currentTheme = this.getCurrentTheme();
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    this.setTheme(newTheme);
  }

  /**
   * Check if dark mode is active
   */
  isDarkMode(): boolean {
    const theme = this.getCurrentTheme();
    if (theme === 'auto') {
      return this.getSystemTheme() === 'dark';
    }
    return theme === 'dark';
  }

  /**
   * Initialize theme on app startup
   */
  private initializeTheme(): void {
    const theme = this.getInitialTheme();
    this.applyTheme(theme);
  }

  /**
   * Get initial theme from localStorage or system preference
   */
  private getInitialTheme(): Theme {
    const stored = localStorage.getItem(this.STORAGE_KEY) as Theme;
    if (stored && ['light', 'dark', 'auto'].includes(stored)) {
      return stored;
    }
    return 'auto';
  }

  /**
   * Detect system theme preference
   */
  private getSystemTheme(): 'light' | 'dark' {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  /**
   * Apply theme to document root
   */
  private applyTheme(theme: Theme): void {
    const effectiveTheme = theme === 'auto' ? this.getSystemTheme() : theme;
    const properties = effectiveTheme === 'dark' ? this.darkTheme : this.lightTheme;

    // Apply CSS custom properties to :root
    const root = document.documentElement;
    Object.entries(properties).forEach(([property, value]) => {
      root.style.setProperty(property, value);
    });

    // Update body class for Material theme
    document.body.classList.remove('light-theme', 'dark-theme');
    document.body.classList.add(`${effectiveTheme}-theme`);

    // Update meta theme-color for mobile browsers
    this.updateMetaThemeColor(effectiveTheme);
  }

  /**
   * Update meta theme-color tag for mobile browsers
   */
  private updateMetaThemeColor(theme: 'light' | 'dark'): void {
    let metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (!metaThemeColor) {
      metaThemeColor = document.createElement('meta');
      metaThemeColor.setAttribute('name', 'theme-color');
      document.head.appendChild(metaThemeColor);
    }
    
    const color = theme === 'dark' ? '#303030' : '#1976d2';
    metaThemeColor.setAttribute('content', color);
  }

  /**
   * Listen to system theme changes
   */
  private listenToSystemThemeChanges(): void {
    if (window.matchMedia) {
      const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
      darkModeQuery.addEventListener('change', (e) => {
        if (this.getCurrentTheme() === 'auto') {
          this.applyTheme('auto');
        }
      });
    }
  }

  /**
   * Get custom property value
   */
  getCustomProperty(property: string): string {
    return getComputedStyle(document.documentElement).getPropertyValue(property).trim();
  }

  /**
   * Set custom property value
   */
  setCustomProperty(property: string, value: string): void {
    document.documentElement.style.setProperty(property, value);
  }

  
}
