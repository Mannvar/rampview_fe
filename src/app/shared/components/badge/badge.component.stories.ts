import type { Meta, StoryObj } from '@storybook/angular';
import { BadgeComponent } from './badge.component';

const meta: Meta<BadgeComponent> = {
  title: 'Components/Badge',
  component: BadgeComponent,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['success', 'warning', 'error', 'info', 'neutral'],
      description: 'Badge color variant',
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Badge size',
    },
    removable: {
      control: 'boolean',
      description: 'Show remove button',
    },
    pill: {
      control: 'boolean',
      description: 'Rounded pill style',
    },
  },
};

export default meta;
type Story = StoryObj<BadgeComponent>;

export const Success: Story = {
  args: {
    variant: 'success',
    size: 'md',
  },
  render: (args) => ({
    props: args,
    template: `<app-badge [variant]="variant" [size]="size">Active</app-badge>`,
  }),
};

export const Warning: Story = {
  args: {
    variant: 'warning',
    size: 'md',
  },
  render: (args) => ({
    props: args,
    template: `<app-badge [variant]="variant" [size]="size">Pending</app-badge>`,
  }),
};

export const Error: Story = {
  args: {
    variant: 'error',
    size: 'md',
  },
  render: (args) => ({
    props: args,
    template: `<app-badge [variant]="variant" [size]="size">Failed</app-badge>`,
  }),
};

export const Info: Story = {
  args: {
    variant: 'info',
    size: 'md',
  },
  render: (args) => ({
    props: args,
    template: `<app-badge [variant]="variant" [size]="size">Information</app-badge>`,
  }),
};

export const Neutral: Story = {
  args: {
    variant: 'neutral',
    size: 'md',
  },
  render: (args) => ({
    props: args,
    template: `<app-badge [variant]="variant" [size]="size">Default</app-badge>`,
  }),
};

export const Removable: Story = {
  args: {
    variant: 'info',
    size: 'md',
    removable: true,
  },
  render: (args) => ({
    props: args,
    template: `<app-badge [variant]="variant" [size]="size" [removable]="removable" (removed)="onRemoved()">Removable</app-badge>`,
  }),
};

export const Pill: Story = {
  args: {
    variant: 'success',
    size: 'md',
    pill: true,
  },
  render: (args) => ({
    props: args,
    template: `<app-badge [variant]="variant" [size]="size" [pill]="pill">Pill Style</app-badge>`,
  }),
};

export const Sizes: Story = {
  render: () => ({
    template: `
      <div style="display: flex; gap: 12px; align-items: center;">
        <app-badge variant="info" size="sm">Small</app-badge>
        <app-badge variant="info" size="md">Medium</app-badge>
        <app-badge variant="info" size="lg">Large</app-badge>
      </div>
    `,
  }),
};

export const AllVariants: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 12px;">
        <app-badge variant="success">Success</app-badge>
        <app-badge variant="warning">Warning</app-badge>
        <app-badge variant="error">Error</app-badge>
        <app-badge variant="info">Info</app-badge>
        <app-badge variant="neutral">Neutral</app-badge>
      </div>
    `,
  }),
};

export const StatusIndicators: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <div><app-badge variant="success">Active</app-badge> User is currently active</div>
        <div><app-badge variant="warning">Pending</app-badge> Awaiting approval</div>
        <div><app-badge variant="error">Inactive</app-badge> User account disabled</div>
        <div><app-badge variant="info">New</app-badge> Recent activity</div>
      </div>
    `,
  }),
};

export const CategoryTags: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 8px;">
        <app-badge variant="neutral" size="sm" [removable]="true" [pill]="true">Aircraft</app-badge>
        <app-badge variant="neutral" size="sm" [removable]="true" [pill]="true">Flight</app-badge>
        <app-badge variant="neutral" size="sm" [removable]="true" [pill]="true">Station</app-badge>
        <app-badge variant="neutral" size="sm" [removable]="true" [pill]="true">Alert</app-badge>
        <app-badge variant="neutral" size="sm" [removable]="true" [pill]="true">Message</app-badge>
      </div>
    `,
  }),
};
