import { Meta, StoryObj, applicationConfig, moduleMetadata } from '@storybook/angular';
import { SelectionSummaryComponent } from './selection-summary.component';
import { ButtonComponent } from '../button/button.component';
import { MatIconModule } from '@angular/material/icon';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { importProvidersFrom } from '@angular/core';

const meta: Meta<SelectionSummaryComponent> = {
  title: 'Components/SelectionSummary',
  component: SelectionSummaryComponent,
  decorators: [
    moduleMetadata({
      imports: [
        SelectionSummaryComponent,
        ButtonComponent,
        MatIconModule
      ]
    }),
    applicationConfig({
      providers: [importProvidersFrom(BrowserAnimationsModule)]
    })
  ],
  tags: ['autodocs'],
  argTypes: {
    selectAll: { action: 'selectAll' },
    clearSelection: { action: 'clearSelection' },
    save: { action: 'save' },
    cancel: { action: 'cancel' }
  }
};

export default meta;
type Story = StoryObj<SelectionSummaryComponent>;

export const NoSelection: Story = {
  args: {
    selectedCount: 0,
    totalCount: 150,
    hasChanges: false
  }
};

export const PartialSelection: Story = {
  args: {
    selectedCount: 8,
    totalCount: 150,
    hasChanges: false
  }
};

export const AllSelected: Story = {
  args: {
    selectedCount: 150,
    totalCount: 150,
    hasChanges: false
  }
};

export const WithUnsavedChanges: Story = {
  args: {
    selectedCount: 12,
    totalCount: 150,
    hasChanges: true
  }
};

export const UnsavedNoSelection: Story = {
  args: {
    selectedCount: 0,
    totalCount: 150,
    hasChanges: true
  },
  parameters: {
    docs: {
      description: {
        story: 'Shows unsaved changes indicator even when nothing is selected.'
      }
    }
  }
};

export const Loading: Story = {
  args: {
    selectedCount: 25,
    totalCount: 150,
    hasChanges: true,
    loading: true
  }
};

export const Disabled: Story = {
  args: {
    selectedCount: 25,
    totalCount: 150,
    hasChanges: true,
    disabled: true
  }
};

export const CustomLabels: Story = {
  args: {
    selectedCount: 10,
    totalCount: 50,
    hasChanges: true,
    saveLabel: 'Update Users',
    cancelLabel: 'Discard',
    selectAllLabel: 'Select All Users',
    clearLabel: 'Clear'
  }
};

export const HiddenActions: Story = {
  args: {
    selectedCount: 10,
    totalCount: 50,
    hasChanges: true,
    showSelectAll: false,
    showClear: false
  },
  parameters: {
    docs: {
      description: {
        story: 'SelectionSummary with select all and clear actions hidden.'
      }
    }
  }
};

export const WithCustomActions: Story = {
  args: {
    selectedCount: 15,
    totalCount: 200,
    hasChanges: false
  },
  render: (args) => ({
    props: args,
    template: `
      <app-selection-summary
        [selectedCount]="selectedCount"
        [totalCount]="totalCount"
        [hasChanges]="hasChanges">
        <div actions style="display: flex; gap: 8px;">
          <app-button variant="outline" size="sm">
            Export Selected
          </app-button>
          <app-button variant="outline" size="sm">
            Delete Selected
          </app-button>
        </div>
      </app-selection-summary>
    `
  }),
  parameters: {
    docs: {
      description: {
        story: 'SelectionSummary with custom action buttons in the actions slot.'
      }
    }
  }
};

export const InteractiveDemo: Story = {
  args: {
    selectedCount: 0,
    totalCount: 100,
    hasChanges: false
  },
  render: (args) => ({
    props: {
      ...args,
      selectedCount: 0,
      hasChanges: false,
      onSelectAll: function() {
        this.selectedCount = this.totalCount;
        console.log('Selected all items');
      },
      onClear: function() {
        this.selectedCount = 0;
        console.log('Cleared selection');
      },
      onSave: function() {
        console.log('Saving changes...');
        setTimeout(() => {
          this.hasChanges = false;
          console.log('Changes saved!');
        }, 1000);
      },
      onCancel: function() {
        this.hasChanges = false;
        this.selectedCount = 0;
        console.log('Changes cancelled');
      },
      onToggleSelection: function() {
        if (this.selectedCount === 0) {
          this.selectedCount = Math.floor(Math.random() * this.totalCount);
        } else {
          this.selectedCount = 0;
        }
        this.hasChanges = true;
      }
    },
    template: `
      <div style="padding: 20px;">
        <div style="margin-bottom: 16px;">
          <app-button variant="outline" size="sm" (click)="onToggleSelection()">
            Toggle Random Selection
          </app-button>
        </div>

        <app-selection-summary
          [selectedCount]="selectedCount"
          [totalCount]="totalCount"
          [hasChanges]="hasChanges"
          (selectAll)="onSelectAll()"
          (clearSelection)="onClear()"
          (save)="onSave()"
          (cancel)="onCancel()">
          <div actions>
            <app-button variant="text" size="sm">
              Export
            </app-button>
          </div>
        </app-selection-summary>

        <div style="margin-top: 24px; padding: 16px; background: #f5f5f5; border-radius: 8px;">
          <h3 style="margin: 0 0 12px 0; font-size: 14px; font-weight: 500;">State</h3>
          <ul style="margin: 0; padding-left: 20px; font-size: 12px;">
            <li>Selected: {{ selectedCount }} / {{ totalCount }}</li>
            <li>Has Changes: {{ hasChanges ? 'Yes' : 'No' }}</li>
          </ul>
        </div>
      </div>
    `
  })
};

export const MessageAccessControl: Story = {
  args: {
    selectedCount: 5,
    totalCount: 47,
    hasChanges: true,
    saveLabel: 'Update Permissions',
    cancelLabel: 'Reset'
  },
  render: (args) => ({
    props: args,
    template: `
      <app-selection-summary
        [selectedCount]="selectedCount"
        [totalCount]="totalCount"
        [hasChanges]="hasChanges"
        [saveLabel]="saveLabel"
        [cancelLabel]="cancelLabel">
        <div actions>
          <app-button variant="text" size="sm">
            Bulk Edit Roles
          </app-button>
        </div>
      </app-selection-summary>
    `
  }),
  parameters: {
    docs: {
      description: {
        story: 'SelectionSummary configured for Message Access Control feature.'
      }
    }
  }
};
