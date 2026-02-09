import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BadgeComponent } from './badge.component';
import { DebugElement } from '@angular/core';
import { By } from '@angular/platform-browser';

describe('BadgeComponent', () => {
  let component: BadgeComponent;
  let fixture: ComponentFixture<BadgeComponent>;
  let badgeElement: DebugElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BadgeComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(BadgeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    badgeElement = fixture.debugElement.query(By.css('.app-badge'));
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Variants', () => {
    it('should render neutral variant by default', () => {
      expect(component.variant).toBe('neutral');
      expect(badgeElement.nativeElement.classList.contains('badge-neutral')).toBe(true);
    });

    it('should render success variant', () => {
      component.variant = 'success';
      fixture.detectChanges();
      
      expect(badgeElement.nativeElement.classList.contains('badge-success')).toBe(true);
    });

    it('should render warning variant', () => {
      component.variant = 'warning';
      fixture.detectChanges();
      
      expect(badgeElement.nativeElement.classList.contains('badge-warning')).toBe(true);
    });

    it('should render error variant', () => {
      component.variant = 'error';
      fixture.detectChanges();
      
      expect(badgeElement.nativeElement.classList.contains('badge-error')).toBe(true);
    });

    it('should render info variant', () => {
      component.variant = 'info';
      fixture.detectChanges();
      
      expect(badgeElement.nativeElement.classList.contains('badge-info')).toBe(true);
    });
  });

  describe('Sizes', () => {
    it('should render medium size by default', () => {
      expect(component.size).toBe('md');
      expect(badgeElement.nativeElement.classList.contains('badge-md')).toBe(true);
    });

    it('should render small size', () => {
      component.size = 'sm';
      fixture.detectChanges();
      
      expect(badgeElement.nativeElement.classList.contains('badge-sm')).toBe(true);
    });

    it('should render large size', () => {
      component.size = 'lg';
      fixture.detectChanges();
      
      expect(badgeElement.nativeElement.classList.contains('badge-lg')).toBe(true);
    });
  });

  describe('Pill Style', () => {
    it('should not be pill style by default', () => {
      expect(component.pill).toBe(false);
      expect(badgeElement.nativeElement.classList.contains('badge-pill')).toBe(false);
    });

    it('should apply pill style', () => {
      component.pill = true;
      fixture.detectChanges();
      
      expect(badgeElement.nativeElement.classList.contains('badge-pill')).toBe(true);
    });
  });

  describe('Removable', () => {
    it('should not be removable by default', () => {
      expect(component.removable).toBe(false);
      const removeButton = fixture.debugElement.query(By.css('.badge-remove'));
      expect(removeButton).toBeFalsy();
    });

    it('should show remove button when removable', () => {
      component.removable = true;
      fixture.detectChanges();
      
      const removeButton = fixture.debugElement.query(By.css('.badge-remove'));
      expect(removeButton).toBeTruthy();
    });

    it('should apply removable class', () => {
      component.removable = true;
      fixture.detectChanges();
      
      expect(badgeElement.nativeElement.classList.contains('badge-removable')).toBe(true);
    });

    it('should emit removed event when remove button clicked', () => {
      component.removable = true;
      fixture.detectChanges();
      spyOn(component.removed, 'emit');
      
      const removeButton = fixture.debugElement.query(By.css('.badge-remove'));
      removeButton.nativeElement.click();
      
      expect(component.removed.emit).toHaveBeenCalled();
    });

    it('should stop propagation when remove button clicked', () => {
      component.removable = true;
      fixture.detectChanges();
      
      const event = new Event('click');
      spyOn(event, 'stopPropagation');
      
      component.onRemove(event);
      
      expect(event.stopPropagation).toHaveBeenCalled();
    });
  });

  describe('Content Projection', () => {
    it('should display projected content', () => {
      const testContent = 'Test Badge';
      fixture.nativeElement.textContent = testContent;
      fixture.detectChanges();
      
      const label = fixture.debugElement.query(By.css('.badge-label'));
      expect(label).toBeTruthy();
    });
  });

  describe('Host Classes', () => {
    it('should return correct classes for default state', () => {
      const classes = component.hostClasses;
      
      expect(classes).toContain('badge-neutral');
      expect(classes).toContain('badge-md');
      expect(classes.length).toBe(2);
    });

    it('should return correct classes for pill badge', () => {
      component.pill = true;
      const classes = component.hostClasses;
      
      expect(classes).toContain('badge-neutral');
      expect(classes).toContain('badge-md');
      expect(classes).toContain('badge-pill');
    });

    it('should return correct classes for removable badge', () => {
      component.removable = true;
      const classes = component.hostClasses;
      
      expect(classes).toContain('badge-neutral');
      expect(classes).toContain('badge-md');
      expect(classes).toContain('badge-removable');
    });

    it('should return correct classes for all options combined', () => {
      component.variant = 'success';
      component.size = 'lg';
      component.pill = true;
      component.removable = true;
      const classes = component.hostClasses;
      
      expect(classes).toContain('badge-success');
      expect(classes).toContain('badge-lg');
      expect(classes).toContain('badge-pill');
      expect(classes).toContain('badge-removable');
      expect(classes.length).toBe(4);
    });
  });

  describe('Accessibility', () => {
    it('should have aria-label on remove button', () => {
      component.removable = true;
      fixture.detectChanges();
      
      const removeButton = fixture.debugElement.query(By.css('.badge-remove'));
      expect(removeButton.nativeElement.getAttribute('aria-label')).toBe('Remove');
    });

    it('should have type="button" on remove button', () => {
      component.removable = true;
      fixture.detectChanges();
      
      const removeButton = fixture.debugElement.query(By.css('.badge-remove'));
      expect(removeButton.nativeElement.type).toBe('button');
    });
  });
});
