import type { Meta, StoryObj } from '@storybook/angular';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { PageHeaderComponent } from './page-header.component';

/**
 * PageHeader is a reusable component for displaying page titles with optional back navigation
 * and action buttons. It follows the RampView design system tokens for consistent styling.
 * 
 * ## Features
 * - Displays title and optional subtitle
 * - Optional back button with navigation event
 * - Content projection slot for action buttons
 * - Responsive layout (stacks on mobile)
 * - Full keyboard navigation support
 * - WCAG 2.1 AA compliant
 */
const meta: Meta<PageHeaderComponent> = {
  title: 'Components/PageHeader',
  component: PageHeaderComponent,
  tags: ['autodocs'],
  decorators: [],
  parameters: {
    docs: {
      description: {
        component: 'A standardized page header component with title, subtitle, back button, and actions slot.',
      },
    },
  },
  argTypes: {
    title: {
      control: 'text',
      description: 'The main heading text',
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: '' },
      },
    },
    subtitle: {
      control: 'text',
      description: 'Optional descriptive text below the title',
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: '' },
      },
    },
    showBack: {
      control: 'boolean',
      description: 'Show/hide the back navigation button',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    back: {
      description: 'Event emitted when back button is clicked',
      table: {
        type: { summary: 'EventEmitter<void>' },
      },
    },
  },
};

export default meta;
type Story = StoryObj<PageHeaderComponent>;

/**
 * Default header with title only
 */
export const Default: Story = {
  args: {
    title: 'Page Title',
    subtitle: '',
    showBack: false,
  },
};

/**
 * Header with title and descriptive subtitle
 */
export const WithSubtitle: Story = {
  args: {
    title: 'Message Access Control',
    subtitle: 'Manage access permissions for messages, alerts, and column visibility across all departments',
    showBack: false,
  },
};

/**
 * Header with back button for navigation
 */
export const WithBackButton: Story = {
  args: {
    title: 'Flight Events Advanced',
    subtitle: 'View and filter flight event data',
    showBack: true,
  },
};

/**
 * Header with action buttons in the actions slot
 */
export const WithActions: Story = {
  args: {
    title: 'Reports Dashboard',
    subtitle: 'View all available reports',
    showBack: false,
  },
  render: (args) => ({
    props: args,
    template: `
      <app-page-header
        [title]="title"
        [subtitle]="subtitle"
        [showBack]="showBack">
        <div page-header-actions style="display: flex; gap: 8px;">
          <button mat-raised-button color="primary">
            <mat-icon>download</mat-icon>
            Export
          </button>
          <button mat-raised-button>
            <mat-icon>settings</mat-icon>
            Settings
          </button>
        </div>
      </app-page-header>
    `,
    moduleMetadata: {
      imports: [PageHeaderComponent, MatButtonModule, MatIconModule],
    },
  }),
};

/**
 * Long title demonstrating text overflow handling
 */
export const LongTitle: Story = {
  args: {
    title: 'Launch Manager Outbound Column Access Control Configuration Settings',
    subtitle: 'This is a very long subtitle that demonstrates how the component handles longer descriptive text that may wrap to multiple lines in the interface',
    showBack: true,
  },
};

/**
 * Minimal header without subtitle or actions
 */
export const Minimal: Story = {
  args: {
    title: 'Dashboard',
    subtitle: '',
    showBack: false,
  },
};

/**
 * Mobile responsive view (use viewport controls to test)
 */
export const MobileView: Story = {
  args: {
    title: 'Flight Alerts',
    subtitle: 'Real-time flight alert monitoring',
    showBack: true,
  },
  parameters: {
    viewport: {
      defaultViewport: 'mobile',
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <app-page-header
        [title]="title"
        [subtitle]="subtitle"
        [showBack]="showBack">
        <div page-header-actions style="display: flex; gap: 8px;">
          <button mat-icon-button color="primary">
            <mat-icon>filter_list</mat-icon>
          </button>
          <button mat-icon-button>
            <mat-icon>more_vert</mat-icon>
          </button>
        </div>
      </app-page-header>
    `,
    moduleMetadata: {
      imports: [PageHeaderComponent, MatButtonModule, MatIconModule],
    },
  }),
};
