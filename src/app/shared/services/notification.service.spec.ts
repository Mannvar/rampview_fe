import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { MatSnackBar, MatSnackBarRef } from '@angular/material/snack-bar';
import { NotificationService, NotificationType, NotificationOptions } from './notification.service';
import { Subject } from 'rxjs';

describe('NotificationService', () => {
  let service: NotificationService;
  let snackBarSpy: jasmine.SpyObj<MatSnackBar>;
  let snackBarRefSpy: jasmine.SpyObj<MatSnackBarRef<any>>;
  let afterDismissedSubject: Subject<any>;
  let onActionSubject: Subject<any>;

  beforeEach(() => {
    snackBarSpy = jasmine.createSpyObj('MatSnackBar', ['open', 'openFromComponent']);
    
    // Create a new spy for each open() call
    snackBarSpy.open.and.callFake(() => {
      afterDismissedSubject = new Subject();
      onActionSubject = new Subject();
      
      snackBarRefSpy = jasmine.createSpyObj('MatSnackBarRef', ['dismiss', 'onAction', 'afterDismissed']);
      snackBarRefSpy.onAction.and.returnValue(onActionSubject.asObservable());
      snackBarRefSpy.afterDismissed.and.returnValue(afterDismissedSubject.asObservable());
      
      return snackBarRefSpy;
    });

    TestBed.configureTestingModule({
      providers: [
        NotificationService,
        { provide: MatSnackBar, useValue: snackBarSpy }
      ]
    });

    service = TestBed.inject(NotificationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Basic Notifications', () => {
    it('should display success notification with default duration', () => {
      service.success('Success message');

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Success message',
        'Close',
        jasmine.objectContaining({
          duration: 3000,
          panelClass: ['success-snackbar']
        })
      );
    });

    it('should display error notification with default duration', () => {
      service.error('Error message');

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Error message',
        'Close',
        jasmine.objectContaining({
          duration: 5000,
          panelClass: ['error-snackbar']
        })
      );
    });

    it('should display warning notification with default duration', () => {
      service.warning('Warning message');

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Warning message',
        'Close',
        jasmine.objectContaining({
          duration: 4000,
          panelClass: ['warning-snackbar']
        })
      );
    });

    it('should display info notification with default duration', () => {
      service.info('Info message');

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Info message',
        'Close',
        jasmine.objectContaining({
          duration: 3000,
          panelClass: ['info-snackbar']
        })
      );
    });
  });

  describe('Custom Options', () => {
    it('should support custom duration', () => {
      service.success('Message', { duration: 10000 });

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Message',
        'Close',
        jasmine.objectContaining({
          duration: 10000
        })
      );
    });

    it('should support no auto-dismiss (duration 0)', () => {
      service.success('Message', { duration: 0 });

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Message',
        'Close',
        jasmine.objectContaining({
          duration: 0
        })
      );
    });

    it('should support custom action text', () => {
      service.success('Message', { action: 'Retry' });

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Message',
        'Retry',
        jasmine.anything()
      );
    });

    it('should support custom horizontal position', () => {
      service.success('Message', { horizontalPosition: 'center' });

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Message',
        'Close',
        jasmine.objectContaining({
          horizontalPosition: 'center'
        })
      );
    });

    it('should support custom vertical position', () => {
      service.success('Message', { verticalPosition: 'bottom' });

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Message',
        'Close',
        jasmine.objectContaining({
          verticalPosition: 'bottom'
        })
      );
    });

    it('should support additional CSS classes (string)', () => {
      service.success('Message', { panelClass: 'custom-class' });

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Message',
        'Close',
        jasmine.objectContaining({
          panelClass: ['success-snackbar', 'custom-class']
        })
      );
    });

    it('should support additional CSS classes (array)', () => {
      service.success('Message', { panelClass: ['class1', 'class2'] });

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Message',
        'Close',
        jasmine.objectContaining({
          panelClass: ['success-snackbar', 'class1', 'class2']
        })
      );
    });
  });

  describe('Action Callbacks', () => {
    it('should call onAction callback when action is clicked', () => {
      const onActionSpy = jasmine.createSpy('onAction');
      service.success('Message', { action: 'Retry', onAction: onActionSpy });

      expect(snackBarRefSpy.onAction).toHaveBeenCalled();
      
      // Trigger the action
      onActionSubject.next(undefined);
      
      expect(onActionSpy).toHaveBeenCalled();
    });

    it('should call onDismiss callback when notification is dismissed', () => {
      const onDismissSpy = jasmine.createSpy('onDismiss');
      service.success('Message', { onDismiss: onDismissSpy });

      expect(snackBarRefSpy.afterDismissed).toHaveBeenCalled();
      
      // Trigger the dismissal
      afterDismissedSubject.next({ dismissedByAction: false });
      
      expect(onDismissSpy).toHaveBeenCalled();
    });
  });

  describe('Queue Management', () => {
    it('should queue notifications when one is already showing', () => {
      // First notification displays immediately
      service.success('First');
      expect(snackBarSpy.open).toHaveBeenCalledTimes(1);
      
      // Second and third are queued
      service.success('Second');
      service.success('Third');
      
      // Still only 1 showing, 2 in queue
      expect(service.getQueueLength()).toBe(2);
    });

    it('should process queue in FIFO order', () => {
      service.success('First');
      service.error('Second');
      service.warning('Third');

      const firstCall = snackBarSpy.open.calls.argsFor(0);
      expect(firstCall[0]).toBe('First');
      
      // Queue contains second and third in order
      expect(service.getQueueLength()).toBe(2);
    });

    it('should clear queue on dismissAll', () => {
      service.success('First');
      service.success('Second');
      service.success('Third');

      expect(service.getQueueLength()).toBe(2);

      service.dismissAll();

      expect(service.getQueueLength()).toBe(0);
    });
  });

  describe('History', () => {
    it('should add notifications to history', () => {
      service.success('Success message');

      const history = service.getHistory();
      expect(history.length).toBe(1);
      expect(history[0].message).toBe('Success message');
      expect(history[0].type).toBe('success');
    });

    it('should include timestamps in history', () => {
      const beforeTime = new Date();
      service.success('Message');
      const afterTime = new Date();

      const history = service.getHistory();
      expect(history[0].timestamp.getTime()).toBeGreaterThanOrEqual(beforeTime.getTime());
      expect(history[0].timestamp.getTime()).toBeLessThanOrEqual(afterTime.getTime());
    });

    it('should include action text in history', () => {
      service.success('Message', { action: 'Retry' });

      const history = service.getHistory();
      expect(history[0].action).toBe('Retry');
    });

    it('should maintain history limit', () => {
      service.setHistoryLimit(3);

      service.success('Message 1');
      // Dismiss first to allow second to process
      afterDismissedSubject.next({ dismissedByAction: false });
      
      service.success('Message 2');
      afterDismissedSubject.next({ dismissedByAction: false });
      
      service.success('Message 3');
      afterDismissedSubject.next({ dismissedByAction: false });
      
      service.success('Message 4');

      const history = service.getHistory();
      expect(history.length).toBe(3);
      expect(history[0].message).toBe('Message 2');
      expect(history[2].message).toBe('Message 4');
    });

    it('should clear history', () => {
      service.success('Message 1');

      expect(service.getHistory().length).toBe(1);

      service.clearHistory();

      expect(service.getHistory().length).toBe(0);
    });

    it('should assign unique IDs to history entries', () => {
      service.success('Message 1');
      
      // Manually trigger the afterDismissed to process the queue
      afterDismissedSubject.next({ dismissedByAction: false });
      
      service.success('Message 2');
      
      // Manually trigger the afterDismissed to process the queue
      afterDismissedSubject.next({ dismissedByAction: false });
      
      service.success('Message 3');

      const history = service.getHistory();
      const ids = history.map(entry => entry.id);
      const uniqueIds = new Set(ids);

      expect(uniqueIds.size).toBe(3);
    });
  });

  describe('Default Configuration', () => {
    it('should allow setting default position', () => {
      service.setDefaultPosition({
        horizontal: 'center',
        vertical: 'bottom'
      });

      service.success('Message');

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Message',
        'Close',
        jasmine.objectContaining({
          horizontalPosition: 'center',
          verticalPosition: 'bottom'
        })
      );
    });

    it('should allow setting default duration', () => {
      service.setDefaultDuration(10000);

      // Use show() method which uses the defaultConfig duration
      service.show('success', { message: 'Message' });

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Message',
        'Close',
        jasmine.objectContaining({
          duration: 10000
        })
      );
    });

    it('should allow options to override defaults', () => {
      service.setDefaultPosition({
        horizontal: 'center',
        vertical: 'bottom'
      });

      service.success('Message', {
        horizontalPosition: 'start',
        verticalPosition: 'top'
      });

      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Message',
        'Close',
        jasmine.objectContaining({
          horizontalPosition: 'start',
          verticalPosition: 'top'
        })
      );
    });
  });

  describe('Dismiss', () => {
    it('should dismiss current notification', () => {
      service.success('Message');
      
      // Verify snackbar was opened
      expect(snackBarSpy.open).toHaveBeenCalled();
      
      service.dismiss();

      expect(snackBarRefSpy.dismiss).toHaveBeenCalled();
    });

    it('should handle dismiss when no notification is showing', () => {
      expect(() => service.dismiss()).not.toThrow();
    });
  });

  describe('Custom Component', () => {
    it('should support custom component notifications', () => {
      class MockComponent {}
      const config = { duration: 5000 };

      service.showCustom(MockComponent, config);

      expect(snackBarSpy.openFromComponent).toHaveBeenCalledWith(
        MockComponent,
        jasmine.objectContaining(config)
      );
    });
  });
});
