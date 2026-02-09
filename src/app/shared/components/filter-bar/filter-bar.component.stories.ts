import { Meta, StoryObj, applicationConfig, moduleMetadata } from '@storybook/angular';
import { FilterBarComponent, FilterConfig } from './filter-bar.component';
import { ButtonComponent } from '../button/button.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { ReactiveFormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { importProvidersFrom } from '@angular/core';

const meta: Meta<FilterBarComponent> = {
  title: 'Components/FilterBar',
  component: FilterBarComponent,
  decorators: [
    moduleMetadata({
      imports: [
        FilterBarComponent,
        ButtonComponent,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatCheckboxModule,
        MatIconModule,
        ReactiveFormsModule
      ]
    }),
    applicationConfig({
      providers: [importProvidersFrom(BrowserAnimationsModule)]
    })
  ],
  tags: ['autodocs']
};

export default meta;
type Story = StoryObj<FilterBarComponent>;

// Basic search configuration
const searchConfig: FilterConfig[] = [
  {
    key: 'search',
    label: 'Search',
    type: 'text',
    placeholder: 'Search messages...'
  }
];

// Status filter configuration
const statusConfig: FilterConfig[] = [
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    options: [
      { value: 'all', label: 'All Status' },
      { value: 'pending', label: 'Pending' },
      { value: 'approved', label: 'Approved' },
      { value: 'rejected', label: 'Rejected' }
    ]
  }
];

// Complex multi-filter configuration
const complexConfig: FilterConfig[] = [
  {
    key: 'search',
    label: 'Search',
    type: 'text',
    placeholder: 'Search by callsign, flight number...'
  },
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    options: [
      { value: '', label: 'All Status' },
      { value: 'active', label: 'Active' },
      { value: 'resolved', label: 'Resolved' },
      { value: 'pending', label: 'Pending' }
    ]
  },
  {
    key: 'priority',
    label: 'Priority',
    type: 'select',
    options: [
      { value: '', label: 'All Priorities' },
      { value: 'high', label: 'High' },
      { value: 'medium', label: 'Medium' },
      { value: 'low', label: 'Low' }
    ]
  },
  {
    key: 'showArchived',
    label: 'Show Archived',
    type: 'checkbox'
  }
];

// Message Access Control specific
const macConfig: FilterConfig[] = [
  {
    key: 'search',
    label: 'Search',
    type: 'text',
    placeholder: 'Search users, roles...'
  },
  {
    key: 'role',
    label: 'Role',
    type: 'select',
    options: [
      { value: '', label: 'All Roles' },
      { value: 'admin', label: 'Administrator' },
      { value: 'supervisor', label: 'Supervisor' },
      { value: 'operator', label: 'Operator' },
      { value: 'viewer', label: 'Viewer' }
    ]
  },
  {
    key: 'department',
    label: 'Department',
    type: 'select',
    options: [
      { value: '', label: 'All Departments' },
      { value: 'ops', label: 'Operations' },
      { value: 'maintenance', label: 'Maintenance' },
      { value: 'ground', label: 'Ground Services' }
    ]
  },
  {
    key: 'activeOnly',
    label: 'Active Users Only',
    type: 'checkbox'
  }
];

export const SearchOnly: Story = {
  args: {
    filters: searchConfig
  }
};

export const SingleSelect: Story = {
  args: {
    filters: statusConfig
  }
};

export const SearchAndSelect: Story = {
  args: {
    filters: [
      {
        key: 'search',
        label: 'Search',
        type: 'text',
        placeholder: 'Search...'
      },
      {
        key: 'category',
        label: 'Category',
        type: 'select',
        options: [
          { value: '', label: 'All Categories' },
          { value: 'acars', label: 'ACARS' },
          { value: 'oooi', label: 'OOOI' },
          { value: 'weather', label: 'Weather' }
        ]
      }
    ]
  }
};

export const WithCheckbox: Story = {
  args: {
    filters: [
      {
        key: 'search',
        label: 'Search',
        type: 'text',
        placeholder: 'Search...'
      },
      {
        key: 'includeArchived',
        label: 'Include Archived',
        type: 'checkbox'
      }
    ]
  }
};

export const ComplexFilters: Story = {
  args: {
    filters: complexConfig
  }
};

export const MessageAccessControl: Story = {
  args: {
    filters: macConfig
  },
  parameters: {
    docs: {
      description: {
        story: 'Filter configuration for Message Access Control feature with role and department filters.'
      }
    }
  }
};

export const WithCustomDebounce: Story = {
  args: {
    filters: searchConfig,
    debounceTime: 500
  },
  parameters: {
    docs: {
      description: {
        story: 'Filter with custom debounce time of 500ms (default is 300ms).'
      }
    }
  }
};

export const InteractiveDemo: Story = {
  args: {
    filters: complexConfig
  },
  render: (args) => ({
    props: {
      ...args,
      onFilterChange: (filters: Record<string, any>) => {
        console.log('Filters changed:', filters);
        // In a real app, this would trigger data fetching
      },
      onClear: () => {
        console.log('Filters cleared');
      }
    },
    template: `
      <div style="padding: 20px; background: #f5f5f5; min-height: 400px;">
        <app-filter-bar
          [filters]="filters"
          [debounceTime]="debounceTime"
          (filterChange)="onFilterChange($event)"
          (clear)="onClear()">
          <div actions>
            <app-button variant="primary" size="sm">
              Export Results
            </app-button>
          </div>
        </app-filter-bar>
        
        <div style="margin-top: 24px; padding: 16px; background: white; border-radius: 8px;">
          <h3 style="margin: 0 0 12px 0; font-size: 14px; font-weight: 500;">Filter State (check console)</h3>
          <p style="margin: 0; font-size: 12px; color: #666;">
            Change any filter value to see the debounced output in the console.
          </p>
        </div>
      </div>
    `
  })
};

export const WithActions: Story = {
  args: {
    filters: complexConfig
  },
  render: (args) => ({
    props: args,
    template: `
      <app-filter-bar [filters]="filters">
        <div actions style="display: flex; gap: 8px;">
          <app-button variant="primary" size="sm">
            Apply Filters
          </app-button>
          <app-button variant="outline" size="sm">
            Save Filter Set
          </app-button>
          <app-button variant="text" size="sm">
            Reset to Default
          </app-button>
        </div>
      </app-filter-bar>
    `
  }),
  parameters: {
    docs: {
      description: {
        story: 'FilterBar with custom action buttons in the actions slot.'
      }
    }
  }
};

export const Disabled: Story = {
  args: {
    filters: complexConfig.map(f => ({ ...f, disabled: true }))
  },
  parameters: {
    docs: {
      description: {
        story: 'All filters can be disabled individually.'
      }
    }
  }
};

export const Loading: Story = {
  args: {
    filters: complexConfig.map(f => ({ ...f, disabled: true }))
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="position: relative;">
        <app-filter-bar [filters]="filters">
          <div actions>
            <app-button variant="primary" size="sm" [loading]="true">
              Loading...
            </app-button>
          </div>
        </app-filter-bar>
        <div style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; 
                    background: rgba(255,255,255,0.7); display: flex; 
                    align-items: center; justify-content: center;
                    border-radius: 8px;">
          <span style="font-size: 14px; color: #666;">Loading filters...</span>
        </div>
      </div>
    `
  }),
  parameters: {
    docs: {
      description: {
        story: 'FilterBar in a loading state with disabled controls.'
      }
    }
  }
};
