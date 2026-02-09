import { Meta, StoryObj, moduleMetadata } from '@storybook/angular';
import { Component } from '@angular/core';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { NotificationService, NotificationHistoryEntry } from './notification.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-notification-demo',
  template: `
    <mat-card>
      <mat-card-header>
        <mat-card-title>Notification Service Demo</mat-card-title>
        <mat-card-subtitle>{{ subtitle }}</mat-card-subtitle>
      </mat-card-header>
      
      <mat-card-content>
        <div class="button-group">
          <button mat-raised-button color="primary" (click)="onButtonClick()">
            {{ buttonLabel }}
          </button>
          <button mat-raised-button (click)="showHistory()" *ngIf="showHistoryButton">
            View History ({{ historyCount }})
          </button>
          <button mat-raised-button color="warn" (click)="clearHistory()" *ngIf="showHistoryButton">
            Clear History
          </button>
          <button mat-stroked-button (click)="dismissAll()" *ngIf="showDismissButton">
            Dismiss All
          </button>
        </div>

        <div class="info-section" *ngIf="description">
          <p>{{ description }}</p>
        </div>

        <div class="history-section" *ngIf="displayHistory">
          <h3>Notification History</h3>
          <mat-list>
            <mat-list-item *ngFor="let entry of history">
              <mat-icon matListItemIcon [color]="getIconColor(entry.type)">
                {{ getIcon(entry.type) }}
              </mat-icon>
              <div matListItemTitle>{{ entry.message }}</div>
              <div matListItemLine>
                {{ entry.timestamp | date:'short' }}
                <span *ngIf="entry.action"> - Action: {{ entry.action }}</span>
              </div>
            </mat-list-item>
          </mat-list>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    mat-card {
      max-width: 800px;
      margin: 20px;
    }

    .button-group {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 16px;
    }

    .info-section {
      margin: 16px 0;
      padding: 12px;
      background-color: #f5f5f5;
      border-radius: 4px;
    }

    .history-section {
      margin-top: 24px;
    }

    .history-section h3 {
      margin-bottom: 12px;
    }
  `]
})
class NotificationDemoComponent {
  buttonLabel = 'Show Notification';
  subtitle = 'Click button to trigger notification';
  description = '';
  showHistoryButton = false;
  showDismissButton = false;
  displayHistory = false;
  history: NotificationHistoryEntry[] = [];
  historyCount = 0;

  constructor(public notificationService: NotificationService) {}

  onButtonClick(): void {
    // Override in stories
  }

  showHistory(): void {
    this.displayHistory = true;
    this.history = this.notificationService.getHistory();
  }

  clearHistory(): void {
    this.notificationService.clearHistory();
    this.history = [];
    this.displayHistory = false;
    this.historyCount = 0;
  }

  dismissAll(): void {
    this.notificationService.dismissAll();
  }

  getIcon(type: string): string {
    const icons: Record<string, string> = {
      success: 'check_circle',
      error: 'error',
      warning: 'warning',
      info: 'info'
    };
    return icons[type] || 'notifications';
  }

  getIconColor(type: string): 'primary' | 'accent' | 'warn' {
    if (type === 'error' || type === 'warning') return 'warn';
    if (type === 'success') return 'primary';
    return 'accent';
  }
}

const meta: Meta<NotificationDemoComponent> = {
  title: 'Services/NotificationService',
  component: NotificationDemoComponent,
  decorators: [
    moduleMetadata({
      declarations: [NotificationDemoComponent],
      imports: [
        CommonModule,
        BrowserAnimationsModule,
        MatSnackBarModule,
        MatButtonModule,
        MatCardModule,
        MatDividerModule,
        MatIconModule,
        MatListModule
      ],
      providers: [NotificationService]
    })
  ],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'Enhanced NotificationService with queue management, positioning, actions, and history tracking.'
      }
    }
  }
};

export default meta;
type Story = StoryObj<NotificationDemoComponent>;

export const Success: Story = {
  render: (args) => ({
    props: {
      ...args,
      onButtonClick: function(this: NotificationDemoComponent) {
        this.notificationService.success('Operation completed successfully!');
      }
    }
  }),
  args: {
    buttonLabel: 'Show Success',
    subtitle: 'Display a success notification',
    description: 'Success notifications use green styling and default to 3 seconds duration.'
  }
};

export const Error: Story = {
  render: (args) => ({
    props: {
      ...args,
      onButtonClick: function(this: NotificationDemoComponent) {
        this.notificationService.error('An error occurred while processing your request.');
      }
    }
  }),
  args: {
    buttonLabel: 'Show Error',
    subtitle: 'Display an error notification',
    description: 'Error notifications use red styling and default to 5 seconds duration.'
  }
};

export const Warning: Story = {
  render: (args) => ({
    props: {
      ...args,
      onButtonClick: function(this: NotificationDemoComponent) {
        this.notificationService.warning('This action cannot be undone.');
      }
    }
  }),
  args: {
    buttonLabel: 'Show Warning',
    subtitle: 'Display a warning notification',
    description: 'Warning notifications use orange styling and default to 4 seconds duration.'
  }
};

export const Info: Story = {
  render: (args) => ({
    props: {
      ...args,
      onButtonClick: function(this: NotificationDemoComponent) {
        this.notificationService.info('New features are available in this release.');
      }
    }
  }),
  args: {
    buttonLabel: 'Show Info',
    subtitle: 'Display an info notification',
    description: 'Info notifications use blue styling and default to 3 seconds duration.'
  }
};

export const WithAction: Story = {
  render: (args) => ({
    props: {
      ...args,
      onButtonClick: function(this: NotificationDemoComponent) {
        this.notificationService.error('Failed to save changes.', {
          action: 'Retry',
          onAction: () => {
            this.notificationService.success('Retry initiated!');
          }
        });
      }
    }
  }),
  args: {
    buttonLabel: 'Show Error with Action',
    subtitle: 'Notification with custom action button',
    description: 'Action button triggers a callback when clicked. Try clicking "Retry".'
  }
};

export const NoDismiss: Story = {
  render: (args) => ({
    props: {
      ...args,
      onButtonClick: function(this: NotificationDemoComponent) {
        this.notificationService.warning('Important: Review required before proceeding.', {
          duration: 0,
          action: 'Dismiss'
        });
      }
    }
  }),
  args: {
    buttonLabel: 'Show Persistent',
    subtitle: 'Notification that stays until dismissed',
    description: 'Set duration to 0 to disable auto-dismiss. User must click action button.',
    showDismissButton: true
  }
};

export const CustomPosition: Story = {
  render: (args) => ({
    props: {
      ...args,
      onButtonClick: function(this: NotificationDemoComponent) {
        this.notificationService.info('Notification at bottom center', {
          horizontalPosition: 'center',
          verticalPosition: 'bottom'
        });
      }
    }
  }),
  args: {
    buttonLabel: 'Show Custom Position',
    subtitle: 'Notification with custom positioning',
    description: 'Supports 5 horizontal positions (start, center, end, left, right) and 2 vertical positions (top, bottom).'
  }
};

export const CustomDuration: Story = {
  render: (args) => ({
    props: {
      ...args,
      onButtonClick: function(this: NotificationDemoComponent) {
        this.notificationService.success('This message will stay for 10 seconds', {
          duration: 10000
        });
      }
    }
  }),
  args: {
    buttonLabel: 'Show Long Duration',
    subtitle: 'Notification with custom duration',
    description: 'Custom duration of 10 seconds. Default durations: success/info (3s), warning (4s), error (5s).'
  }
};

export const QueueManagement: Story = {
  render: (args) => ({
    props: {
      ...args,
      onButtonClick: function(this: NotificationDemoComponent) {
        this.notificationService.success('First notification');
        this.notificationService.warning('Second notification');
        this.notificationService.error('Third notification');
        this.notificationService.info('Fourth notification');
      }
    }
  }),
  args: {
    buttonLabel: 'Queue Multiple',
    subtitle: 'Demonstrate queue management',
    description: 'Multiple notifications are queued and displayed sequentially with a 300ms delay between each.',
    showDismissButton: true
  }
};

export const WithHistory: Story = {
  render: (args) => ({
    props: {
      ...args,
      onButtonClick: function(this: NotificationDemoComponent) {
        const types: Array<'success' | 'error' | 'warning' | 'info'> = ['success', 'error', 'warning', 'info'];
        const type = types[Math.floor(Math.random() * types.length)];
        const messages = [
          'Operation completed',
          'File saved successfully',
          'Connection established',
          'Data synchronized',
          'Settings updated'
        ];
        const message = messages[Math.floor(Math.random() * messages.length)];
        
        this.notificationService[type](message, {
          action: 'View',
          onAction: () => console.log('Action clicked')
        });
        
        this.historyCount = this.notificationService.getHistory().length;
      }
    }
  }),
  args: {
    buttonLabel: 'Add Random Notification',
    subtitle: 'Track notification history',
    description: 'All notifications are tracked in history with timestamps and action text. History limit: 50 entries.',
    showHistoryButton: true
  }
};

export const OnDismissCallback: Story = {
  render: (args) => ({
    props: {
      ...args,
      onButtonClick: function(this: NotificationDemoComponent) {
        this.notificationService.info('Watch console for dismiss event', {
          duration: 3000,
          onDismiss: () => {
            console.log('Notification was dismissed');
            this.notificationService.success('Dismiss callback executed!');
          }
        });
      }
    }
  }),
  args: {
    buttonLabel: 'Show with Dismiss Callback',
    subtitle: 'Callback when notification is dismissed',
    description: 'onDismiss callback is triggered when notification auto-dismisses or is manually closed.'
  }
};

export const AllPositions: Story = {
  render: (args) => ({
    props: {
      ...args,
      onButtonClick: function(this: NotificationDemoComponent) {
        const positions: Array<{h: any, v: any}> = [
          { h: 'start', v: 'top' },
          { h: 'center', v: 'top' },
          { h: 'end', v: 'top' },
          { h: 'start', v: 'bottom' },
          { h: 'center', v: 'bottom' },
          { h: 'end', v: 'bottom' }
        ];
        
        positions.forEach((pos, index) => {
          setTimeout(() => {
            this.notificationService.info(`Position: ${pos.h}-${pos.v}`, {
              horizontalPosition: pos.h,
              verticalPosition: pos.v,
              duration: 2000
            });
          }, index * 2500);
        });
      }
    }
  }),
  args: {
    buttonLabel: 'Show All Positions',
    subtitle: 'Demonstrate all 6 positioning options',
    description: 'Shows notifications at all 6 positions sequentially: top-start, top-center, top-end, bottom-start, bottom-center, bottom-end.'
  }
};
