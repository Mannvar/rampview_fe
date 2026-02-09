import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    localStorage.clear();
    service = TestBed.inject(ThemeService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('initialization', () => {
    it('should initialize with auto theme by default', () => {
      expect(service.getCurrentTheme()).toBe('auto');
    });

    it('should load saved theme from localStorage', () => {
      localStorage.setItem('app-theme', 'dark');
      const newService = new ThemeService();
      expect(newService.getCurrentTheme()).toBe('dark');
    });
  });

  describe('setTheme', () => {
    it('should set theme and save to localStorage', () => {
      service.setTheme('dark');
      expect(service.getCurrentTheme()).toBe('dark');
      expect(localStorage.getItem('app-theme')).toBe('dark');
    });

    it('should apply theme to document', () => {
      service.setTheme('dark');
      expect(document.body.classList.contains('dark-theme')).toBe(true);
    });

    it('should emit theme change', (done) => {
      service.theme$.subscribe(theme => {
        if (theme === 'light') {
          expect(theme).toBe('light');
          done();
        }
      });
      service.setTheme('light');
    });
  });

  describe('toggleTheme', () => {
    it('should toggle from light to dark', () => {
      service.setTheme('light');
      service.toggleTheme();
      expect(service.getCurrentTheme()).toBe('dark');
    });

    it('should toggle from dark to light', () => {
      service.setTheme('dark');
      service.toggleTheme();
      expect(service.getCurrentTheme()).toBe('light');
    });
  });

  describe('isDarkMode', () => {
    it('should return true when dark theme is active', () => {
      service.setTheme('dark');
      expect(service.isDarkMode()).toBe(true);
    });

    it('should return false when light theme is active', () => {
      service.setTheme('light');
      expect(service.isDarkMode()).toBe(false);
    });
  });

  describe('custom properties', () => {
    it('should get custom property value', () => {
      service.setTheme('light');
      const primary = service.getCustomProperty('--primary-color');
      expect(primary).toBeTruthy();
    });

    it('should set custom property value', () => {
      service.setCustomProperty('--test-color', '#ff0000');
      const value = service.getCustomProperty('--test-color');
      expect(value).toBe('#ff0000');
    });
  });

  describe('CSS custom properties application', () => {
    it('should apply light theme properties', () => {
      service.setTheme('light');
      const bgColor = getComputedStyle(document.documentElement)
        .getPropertyValue('--background-color').trim();
      expect(bgColor).toBeTruthy();
    });

    it('should apply dark theme properties', () => {
      service.setTheme('dark');
      const bgColor = getComputedStyle(document.documentElement)
        .getPropertyValue('--background-color').trim();
      expect(bgColor).toBeTruthy();
    });
  });

  describe('meta theme-color', () => {
    it('should update meta theme-color for mobile browsers', () => {
      service.setTheme('dark');
      const meta = document.querySelector('meta[name="theme-color"]');
      expect(meta).toBeTruthy();
      expect(meta?.getAttribute('content')).toBeTruthy();
    });
  });
});
