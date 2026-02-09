import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ButtonComponent } from './button.component';
import { DebugElement } from '@angular/core';
import { By } from '@angular/platform-browser';

describe('ButtonComponent', () => {
  let component: ButtonComponent;
  let fixture: ComponentFixture<ButtonComponent>;
  let buttonElement: DebugElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ButtonComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    buttonElement = fixture.debugElement.query(By.css('button'));
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Variants', () => {
    it('should render primary variant by default', () => {
      expect(component.variant).toBe('primary');
      expect(buttonElement.nativeElement.classList.contains('btn-primary')).toBe(true);
    });

    it('should render secondary variant', () => {
      component.variant = 'secondary';
      fixture.detectChanges();
      
      expect(buttonElement.nativeElement.classList.contains('btn-secondary')).toBe(true);
    });

    it('should render outline variant', () => {
      component.variant = 'outline';
      fixture.detectChanges();
      
      expect(buttonElement.nativeElement.classList.contains('btn-outline')).toBe(true);
    });

    it('should render text variant', () => {
      component.variant = 'text';
      fixture.detectChanges();
      
      expect(buttonElement.nativeElement.classList.contains('btn-text')).toBe(true);
    });

    it('should render icon variant', () => {
      component.variant = 'icon';
      fixture.detectChanges();
      
      expect(buttonElement.nativeElement.classList.contains('btn-icon')).toBe(true);
    });
  });

  describe('Sizes', () => {
    it('should render medium size by default', () => {
      expect(component.size).toBe('md');
      expect(buttonElement.nativeElement.classList.contains('btn-md')).toBe(true);
    });

    it('should render small size', () => {
      component.size = 'sm';
      fixture.detectChanges();
      
      expect(buttonElement.nativeElement.classList.contains('btn-sm')).toBe(true);
    });

    it('should render large size', () => {
      component.size = 'lg';
      fixture.detectChanges();
      
      expect(buttonElement.nativeElement.classList.contains('btn-lg')).toBe(true);
    });
  });

  describe('States', () => {
    it('should be enabled by default', () => {
      expect(component.disabled).toBe(false);
      expect(component.isDisabled).toBe(false);
      expect(buttonElement.nativeElement.disabled).toBe(false);
    });

    it('should be disabled when disabled is true', () => {
      component.disabled = true;
      fixture.detectChanges();
      
      expect(component.isDisabled).toBe(true);
      expect(buttonElement.nativeElement.disabled).toBe(true);
    });

    it('should show loading state', () => {
      component.loading = true;
      fixture.detectChanges();
      
      expect(component.isDisabled).toBe(true);
      expect(buttonElement.nativeElement.disabled).toBe(true);
      expect(buttonElement.nativeElement.classList.contains('btn-loading')).toBe(true);
    });

    it('should show spinner when loading', () => {
      component.loading = true;
      fixture.detectChanges();
      
      const spinner = fixture.debugElement.query(By.css('mat-spinner'));
      expect(spinner).toBeTruthy();
    });

    it('should hide leading icon when loading', () => {
      component.loading = true;
      fixture.detectChanges();
      
      const leadingIcon = fixture.debugElement.query(By.css('.btn-icon-leading'));
      expect(leadingIcon).toBeFalsy();
    });
  });

  describe('Full Width', () => {
    it('should not be full width by default', () => {
      expect(component.fullWidth).toBe(false);
      expect(buttonElement.nativeElement.classList.contains('btn-full-width')).toBe(false);
    });

    it('should apply full width class', () => {
      component.fullWidth = true;
      fixture.detectChanges();
      
      expect(buttonElement.nativeElement.classList.contains('btn-full-width')).toBe(true);
    });
  });

  describe('Click Events', () => {
    it('should emit clicked event when button is clicked', () => {
      spyOn(component.clicked, 'emit');
      
      buttonElement.nativeElement.click();
      
      expect(component.clicked.emit).toHaveBeenCalled();
    });

    it('should not emit clicked event when disabled', () => {
      component.disabled = true;
      fixture.detectChanges();
      spyOn(component.clicked, 'emit');
      
      component.onClick(new MouseEvent('click'));
      
      expect(component.clicked.emit).not.toHaveBeenCalled();
    });

    it('should not emit clicked event when loading', () => {
      component.loading = true;
      fixture.detectChanges();
      spyOn(component.clicked, 'emit');
      
      component.onClick(new MouseEvent('click'));
      
      expect(component.clicked.emit).not.toHaveBeenCalled();
    });
  });

  describe('Button Type', () => {
    it('should have button type by default', () => {
      expect(component.type).toBe('button');
      expect(buttonElement.nativeElement.type).toBe('button');
    });

    it('should support submit type', () => {
      component.type = 'submit';
      fixture.detectChanges();
      
      expect(buttonElement.nativeElement.type).toBe('submit');
    });

    it('should support reset type', () => {
      component.type = 'reset';
      fixture.detectChanges();
      
      expect(buttonElement.nativeElement.type).toBe('reset');
    });
  });

  describe('Accessibility', () => {
    it('should apply aria-label when provided', () => {
      component.ariaLabel = 'Save document';
      fixture.detectChanges();
      
      expect(buttonElement.nativeElement.getAttribute('aria-label')).toBe('Save document');
    });

    it('should be disabled in the DOM when disabled', () => {
      component.disabled = true;
      fixture.detectChanges();
      
      expect(buttonElement.nativeElement.disabled).toBe(true);
    });

    it('should be disabled in the DOM when loading', () => {
      component.loading = true;
      fixture.detectChanges();
      
      expect(buttonElement.nativeElement.disabled).toBe(true);
    });
  });

  describe('Host Classes', () => {
    it('should return correct classes for default state', () => {
      const classes = component.hostClasses;
      
      expect(classes).toContain('btn-primary');
      expect(classes).toContain('btn-md');
      expect(classes.length).toBe(2);
    });

    it('should return correct classes for loading state', () => {
      component.loading = true;
      const classes = component.hostClasses;
      
      expect(classes).toContain('btn-primary');
      expect(classes).toContain('btn-md');
      expect(classes).toContain('btn-loading');
    });

    it('should return correct classes for full width', () => {
      component.fullWidth = true;
      const classes = component.hostClasses;
      
      expect(classes).toContain('btn-primary');
      expect(classes).toContain('btn-md');
      expect(classes).toContain('btn-full-width');
    });
  });
});
