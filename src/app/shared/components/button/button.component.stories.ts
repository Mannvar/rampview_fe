import type { Meta, StoryObj } from '@storybook/angular';
import { MatIconModule } from '@angular/material/icon';
import { ButtonComponent } from './button.component';

const meta: Meta<ButtonComponent> = {
  title: 'Components/Button',
  component: ButtonComponent,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'outline', 'text', 'icon'],
      description: 'Button style variant',
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Button size',
    },
    disabled: {
      control: 'boolean',
      description: 'Disabled state',
    },
    loading: {
      control: 'boolean',
      description: 'Loading state with spinner',
    },
    fullWidth: {
      control: 'boolean',
      description: 'Full width button',
    },
  },
};

export default meta;
type Story = StoryObj<ButtonComponent>;

export const Primary: Story = {
  args: {
    variant: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
  },
  render: (args) => ({
    props: args,
    template: `<app-button [variant]="variant" [size]="size" [disabled]="disabled" [loading]="loading">Primary Button</app-button>`,
  }),
};

export const Secondary: Story = {
  args: {
    variant: 'secondary',
    size: 'md',
  },
  render: (args) => ({
    props: args,
    template: `<app-button [variant]="variant" [size]="size">Secondary Button</app-button>`,
  }),
};

export const Outline: Story = {
  args: {
    variant: 'outline',
    size: 'md',
  },
  render: (args) => ({
    props: args,
    template: `<app-button [variant]="variant" [size]="size">Outline Button</app-button>`,
  }),
};

export const Text: Story = {
  args: {
    variant: 'text',
    size: 'md',
  },
  render: (args) => ({
    props: args,
    template: `<app-button [variant]="variant" [size]="size">Text Button</app-button>`,
  }),
};

export const WithLeadingIcon: Story = {
  args: {
    variant: 'primary',
    size: 'md',
  },
  render: (args) => ({
    props: args,
    template: `
      <app-button [variant]="variant" [size]="size">
        <mat-icon leading>save</mat-icon>
        Save Changes
      </app-button>
    `,
    moduleMetadata: {
      imports: [ButtonComponent, MatIconModule],
    },
  }),
};

export const WithTrailingIcon: Story = {
  args: {
    variant: 'primary',
    size: 'md',
  },
  render: (args) => ({
    props: args,
    template: `
      <app-button [variant]="variant" [size]="size">
        Download
        <mat-icon trailing>download</mat-icon>
      </app-button>
    `,
    moduleMetadata: {
      imports: [ButtonComponent, MatIconModule],
    },
  }),
};

export const IconOnly: Story = {
  args: {
    variant: 'icon',
    size: 'md',
    ariaLabel: 'Delete item',
  },
  render: (args) => ({
    props: args,
    template: `
      <app-button [variant]="variant" [size]="size" [ariaLabel]="ariaLabel">
        <mat-icon>delete</mat-icon>
      </app-button>
    `,
    moduleMetadata: {
      imports: [ButtonComponent, MatIconModule],
    },
  }),
};

export const Loading: Story = {
  args: {
    variant: 'primary',
    size: 'md',
    loading: true,
  },
  render: (args) => ({
    props: args,
    template: `<app-button [variant]="variant" [size]="size" [loading]="loading">Loading...</app-button>`,
  }),
};

export const Disabled: Story = {
  args: {
    variant: 'primary',
    size: 'md',
    disabled: true,
  },
  render: (args) => ({
    props: args,
    template: `<app-button [variant]="variant" [size]="size" [disabled]="disabled">Disabled Button</app-button>`,
  }),
};

export const Sizes: Story = {
  render: () => ({
    template: `
      <div style="display: flex; gap: 16px; align-items: center;">
        <app-button variant="primary" size="sm">Small</app-button>
        <app-button variant="primary" size="md">Medium</app-button>
        <app-button variant="primary" size="lg">Large</app-button>
      </div>
    `,
  }),
};

export const AllVariants: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; gap: 16px;">
          <app-button variant="primary">Primary</app-button>
          <app-button variant="secondary">Secondary</app-button>
          <app-button variant="outline">Outline</app-button>
          <app-button variant="text">Text</app-button>
          <app-button variant="icon" ariaLabel="Settings">
            <mat-icon>settings</mat-icon>
          </app-button>
        </div>
      </div>
    `,
    moduleMetadata: {
      imports: [ButtonComponent, MatIconModule],
    },
  }),
};

export const FullWidth: Story = {
  args: {
    variant: 'primary',
    size: 'md',
    fullWidth: true,
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 400px;">
        <app-button [variant]="variant" [size]="size" [fullWidth]="fullWidth">
          <mat-icon leading>save</mat-icon>
          Save Full Width
        </app-button>
      </div>
    `,
    moduleMetadata: {
      imports: [ButtonComponent, MatIconModule],
    },
  }),
};
