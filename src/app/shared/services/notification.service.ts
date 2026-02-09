import { Injectable } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig, MatSnackBarHorizontalPosition, MatSnackBarVerticalPosition, MatSnackBarRef } from '@angular/material/snack-bar';
import { ComponentType } from '@angular/cdk/portal';
import { LiveAnnouncer, AriaLivePoliteness } from '@angular/cdk/a11y';

/**
 * Notification type enumeration
 */
export type NotificationType = 'success' | 'error' | 'warning' | 'info';

/**
 * Notification position configuration
 */
export interface NotificationPosition {
  horizontal: MatSnackBarHorizontalPosition;
  vertical: MatSnackBarVerticalPosition;
}

/**
 * Enhanced notification options
 */
export interface NotificationOptions {
  /** Message to display */
  message: string;
  /** Action button text (optional) */
  action?: string;
  /** Duration in milliseconds (0 = no auto-dismiss) */
  duration?: number;
  /** Horizontal position */
  horizontalPosition?: MatSnackBarHorizontalPosition;
  /** Vertical position */
  verticalPosition?: MatSnackBarVerticalPosition;
  /** Additional CSS classes */
  panelClass?: string | string[];
  /** Callback when action is clicked */
  onAction?: () => void;
  /** Callback when notification is dismissed */
  onDismiss?: () => void;
}

/**
 * Notification queue item
 */
interface QueuedNotification {
  type: NotificationType;
  options: NotificationOptions;
}

/**
 * Notification history entry
 */
export interface NotificationHistoryEntry {
  id: number;
  type: NotificationType;
  message: string;
  timestamp: Date;
  action?: string;
}

/**
 * Enhanced NotificationService with queue management, positioning, actions, and history
 * 
 * @example
 * ```typescript
 * // Basic usage
 * notificationService.success('Operation completed');
 * 
 * // With action
 * notificationService.error('Failed to save', {
 *   action: 'Retry',
 *   onAction: () => this.retry()
 * });
 * 
 * // Custom position
 * notificationService.warning('Warning message', {
 *   horizontalPosition: 'center',
 *   verticalPosition: 'bottom'
 * });
 * 
 * // No auto-dismiss
 * notificationService.info('Important message', {
 *   duration: 0,
 *   action: 'Dismiss'
 * });
 * ```
 */
@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private defaultConfig: MatSnackBarConfig = {
    horizontalPosition: 'end',
    verticalPosition: 'top',
    duration: 3000
  };

  private queue: QueuedNotification[] = [];
  private isShowingNotification = false;
  private currentSnackBarRef: MatSnackBarRef<any> | null = null;
  private history: NotificationHistoryEntry[] = [];
  private historyLimit = 50;
  private notificationIdCounter = 0;

  constructor(
    private snackBar: MatSnackBar,
    private liveAnnouncer: LiveAnnouncer
  ) {}

  /**
   * Display a success notification
   */
  success(message: string, options?: Partial<NotificationOptions>): void {
    this.liveAnnouncer.announce(message, 'polite');
    this.show('success', { message, duration: 3000, ...options });
  }

  /**
   * Display an error notification
   */
  error(message: string, options?: Partial<NotificationOptions>): void {
    this.liveAnnouncer.announce(message, 'assertive');
    this.show('error', { message, duration: 5000, ...options });
  }

  /**
   * Display a warning notification
   */
  warning(message: string, options?: Partial<NotificationOptions>): void {
    this.liveAnnouncer.announce(message, 'assertive');
    this.show('warning', { message, duration: 4000, ...options });
  }

  /**
   * Display an info notification
   */
  info(message: string, options?: Partial<NotificationOptions>): void {
    this.liveAnnouncer.announce(message, 'polite');
    this.show('info', { message, duration: 3000, ...options });
  }

  /**
   * Display a notification with full options
   */
  show(type: NotificationType, options: NotificationOptions): void {
    const queuedNotification: QueuedNotification = { type, options };
    
    if (this.isShowingNotification) {
      this.queue.push(queuedNotification);
    } else {
      this.displayNotification(type, options);
    }
  }

  /**
   * Display a custom component notification
   */
  showCustom<T>(component: ComponentType<T>, config?: MatSnackBarConfig): MatSnackBarRef<T> {
    return this.snackBar.openFromComponent(component, {
      ...this.defaultConfig,
      ...config
    });
  }

  /**
   * Dismiss the current notification
   */
  dismiss(): void {
    if (this.currentSnackBarRef) {
      this.currentSnackBarRef.dismiss();
    }
  }

  /**
   * Dismiss all notifications (current + queued)
   */
  dismissAll(): void {
    this.queue = [];
    this.dismiss();
  }

  /**
   * Get notification history
   */
  getHistory(): NotificationHistoryEntry[] {
    return [...this.history];
  }

  /**
   * Clear notification history
   */
  clearHistory(): void {
    this.history = [];
  }

  /**
   * Set default notification position
   */
  setDefaultPosition(position: NotificationPosition): void {
    this.defaultConfig.horizontalPosition = position.horizontal;
    this.defaultConfig.verticalPosition = position.vertical;
  }

  /**
   * Set default notification duration
   */
  setDefaultDuration(duration: number): void {
    this.defaultConfig.duration = duration;
  }

  /**
   * Set history limit
   */
  setHistoryLimit(limit: number): void {
    this.historyLimit = limit;
    if (this.history.length > limit) {
      this.history = this.history.slice(-limit);
    }
  }

  /**
   * Get current queue length
   */
  getQueueLength(): number {
    return this.queue.length;
  }

  /**
   * Display notification and manage queue
   */
  private displayNotification(type: NotificationType, options: NotificationOptions): void {
    this.isShowingNotification = true;

    const config: MatSnackBarConfig = {
      horizontalPosition: options.horizontalPosition || this.defaultConfig.horizontalPosition,
      verticalPosition: options.verticalPosition || this.defaultConfig.verticalPosition,
      duration: options.duration !== undefined ? options.duration : this.defaultConfig.duration,
      panelClass: this.getPanelClasses(type, options.panelClass)
    };

    this.currentSnackBarRef = this.snackBar.open(
      options.message,
      options.action || 'Close',
      config
    );

    // Add to history
    this.addToHistory(type, options);

    // Handle action click
    if (options.onAction) {
      this.currentSnackBarRef.onAction().subscribe(() => {
        options.onAction!();
      });
    }

    // Handle dismissal and queue processing
    this.currentSnackBarRef.afterDismissed().subscribe(() => {
      if (options.onDismiss) {
        options.onDismiss();
      }
      this.processQueue();
    });
  }

  /**
   * Process the next notification in queue
   */
  private processQueue(): void {
    this.isShowingNotification = false;
    this.currentSnackBarRef = null;

    if (this.queue.length > 0) {
      const next = this.queue.shift()!;
      setTimeout(() => {
        this.displayNotification(next.type, next.options);
      }, 300); // Small delay between notifications
    }
  }

  /**
   * Get panel CSS classes for notification type
   */
  private getPanelClasses(type: NotificationType, additionalClasses?: string | string[]): string[] {
    const classes = [`${type}-snackbar`];
    
    if (additionalClasses) {
      if (Array.isArray(additionalClasses)) {
        classes.push(...additionalClasses);
      } else {
        classes.push(additionalClasses);
      }
    }
    
    return classes;
  }

  /**
   * Add notification to history
   */
  private addToHistory(type: NotificationType, options: NotificationOptions): void {
    const entry: NotificationHistoryEntry = {
      id: ++this.notificationIdCounter,
      type,
      message: options.message,
      timestamp: new Date(),
      action: options.action
    };

    this.history.push(entry);

    // Maintain history limit
    if (this.history.length > this.historyLimit) {
      this.history.shift();
    }
  }
}
