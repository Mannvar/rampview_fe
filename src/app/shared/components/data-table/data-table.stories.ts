import type { Meta, StoryObj } from '@storybook/angular';
import { DataTableComponent, DataTableColumn, DataTableAction } from './data-table.component';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

// Sample data for stories
const sampleUsers = [
  { id: 1, name: 'John Doe', email: 'john.doe@example.com', role: 'Admin', status: 'Active', lastLogin: '2024-01-03' },
  { id: 2, name: 'Jane Smith', email: 'jane.smith@example.com', role: 'Editor', status: 'Active', lastLogin: '2024-01-04' },
  { id: 3, name: 'Bob Johnson', email: 'bob.johnson@example.com', role: 'Viewer', status: 'Inactive', lastLogin: '2023-12-15' },
  { id: 4, name: 'Alice Williams', email: 'alice.w@example.com', role: 'Editor', status: 'Active', lastLogin: '2024-01-02' },
  { id: 5, name: 'Charlie Brown', email: 'charlie.b@example.com', role: 'Viewer', status: 'Active', lastLogin: '2024-01-04' },
];

const userColumns: DataTableColumn[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { 
    key: 'status', 
    label: 'Status', 
    sortable: true,
    cellClass: (row: any) => row.status === 'Active' ? 'status-active' : 'status-inactive'
  },
  { key: 'lastLogin', label: 'Last Login', sortable: true },
];

const userActions: DataTableAction[] = [
  {
    label: 'Edit',
    icon: 'edit',
    color: 'primary',
    tooltip: 'Edit user',
    handler: (row: any) => console.log('Edit', row),
  },
  {
    label: 'Delete',
    icon: 'delete',
    color: 'warn',
    tooltip: 'Delete user',
    disabled: (row: any) => row.role === 'Admin',
    handler: (row: any) => console.log('Delete', row),
  },
];

const meta: Meta<DataTableComponent> = {
  title: 'Components/DataTable',
  component: DataTableComponent,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: `
# DataTable Component

A feature-rich table component built on Angular Material that provides:

- **Selection**: Single or multiple row selection with checkboxes
- **Sorting**: Single or multi-column sorting
- **Pagination**: Client-side and server-side pagination support
- **Actions**: Row-level action buttons
- **Export**: CSV/Excel export functionality
- **Loading State**: Built-in loading overlay
- **Empty State**: Customizable empty state
- **Sticky Header**: Fixed header for scrollable tables
- **Responsive**: Mobile-friendly design

## Usage Example

\`\`\`typescript
columns: DataTableColumn[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { 
    key: 'amount', 
    label: 'Amount',
    format: (value) => \`$\${value.toFixed(2)}\`
  }
];

actions: DataTableAction[] = [
  {
    label: 'Edit',
    icon: 'edit',
    handler: (row) => this.onEdit(row)
  }
];
\`\`\`
        `,
      },
    },
  },
  decorators: [
    (story) => ({
      ...story(),
      moduleMetadata: {
        imports: [NoopAnimationsModule],
      },
    }),
  ],
};

export default meta;
type Story = StoryObj<DataTableComponent>;

/**
 * Basic table with minimal configuration.
 * Shows data in a simple table format without extra features.
 */
export const Basic: Story = {
  args: {
    data: sampleUsers,
    columns: userColumns,
    selection: false,
    sortable: false,
    pagination: false,
    exportable: false,
  },
};

/**
 * Table with sorting enabled.
 * Click column headers to sort data.
 */
export const WithSorting: Story = {
  args: {
    data: sampleUsers,
    columns: userColumns,
    sortable: true,
    pagination: false,
  },
};

/**
 * Table with pagination.
 * Navigate through pages using the paginator controls.
 */
export const WithPagination: Story = {
  args: {
    data: [...sampleUsers, ...sampleUsers, ...sampleUsers], // 15 items
    columns: userColumns,
    pagination: true,
    pageSize: 5,
    pageSizeOptions: [5, 10, 25],
  },
};

/**
 * Table with single row selection.
 * Click checkboxes to select one row at a time.
 */
export const SingleSelection: Story = {
  args: {
    data: sampleUsers,
    columns: userColumns,
    selection: true,
    selectionMode: 'single',
    pagination: false,
  },
};

/**
 * Table with multiple row selection.
 * Select multiple rows using checkboxes.
 */
export const MultipleSelection: Story = {
  args: {
    data: sampleUsers,
    columns: userColumns,
    selection: true,
    selectionMode: 'multiple',
    pagination: false,
  },
};

/**
 * Table with row action buttons.
 * Each row displays action buttons (Edit/Delete).
 * Note: Delete is disabled for Admin users.
 */
export const WithActions: Story = {
  args: {
    data: sampleUsers,
    columns: userColumns,
    actions: userActions,
    pagination: false,
  },
};

/**
 * Complete table with all features enabled.
 * Selection, sorting, pagination, actions, and export.
 */
export const FullFeatured: Story = {
  args: {
    data: [...sampleUsers, ...sampleUsers, ...sampleUsers],
    columns: userColumns,
    actions: userActions,
    selection: true,
    selectionMode: 'multiple',
    sortable: true,
    pagination: true,
    pageSize: 5,
    pageSizeOptions: [5, 10, 25],
    exportable: true,
    exportFilename: 'users',
  },
};

/**
 * Table in loading state.
 * Shows loading spinner overlay.
 */
export const Loading: Story = {
  args: {
    data: sampleUsers,
    columns: userColumns,
    loading: true,
  },
};

/**
 * Table with no data.
 * Shows empty state message.
 */
export const Empty: Story = {
  args: {
    data: [],
    columns: userColumns,
    emptyMessage: 'No users found',
  },
};

/**
 * Table with custom empty message.
 */
export const CustomEmptyState: Story = {
  args: {
    data: [],
    columns: userColumns,
    emptyMessage: 'No results match your search criteria',
    pagination: false,
  },
};

/**
 * Table with clickable rows.
 * Rows emit click events when clicked.
 */
export const ClickableRows: Story = {
  args: {
    data: sampleUsers,
    columns: userColumns,
    rowClickEnabled: true,
    pagination: false,
  },
};

/**
 * Table with formatted columns.
 * Shows custom formatting for specific columns.
 */
export const WithFormatting: Story = {
  args: {
    data: [
      { id: 1, product: 'Laptop', price: 1299.99, quantity: 5, date: '2024-01-15' },
      { id: 2, product: 'Mouse', price: 29.99, quantity: 150, date: '2024-01-16' },
      { id: 3, product: 'Keyboard', price: 89.50, quantity: 75, date: '2024-01-17' },
    ],
    columns: [
      { key: 'product', label: 'Product', sortable: true },
      { 
        key: 'price', 
        label: 'Price', 
        sortable: true,
        format: (value: number) => `$${value.toFixed(2)}`,
        align: 'right'
      },
      { 
        key: 'quantity', 
        label: 'In Stock', 
        sortable: true,
        format: (value: number, row: any) => value > 100 ? `${value} ✓` : `${value}`,
        align: 'center'
      },
      { 
        key: 'date', 
        label: 'Date Added', 
        sortable: true,
        format: (value: string) => new Date(value).toLocaleDateString()
      },
    ],
    pagination: false,
  },
};

/**
 * Table with sticky header.
 * Header remains visible when scrolling.
 */
export const StickyHeader: Story = {
  args: {
    data: Array.from({ length: 50 }, (_, i) => ({
      id: i + 1,
      name: `User ${i + 1}`,
      email: `user${i + 1}@example.com`,
      role: ['Admin', 'Editor', 'Viewer'][i % 3],
      status: i % 3 === 0 ? 'Inactive' : 'Active',
      lastLogin: `2024-01-${(i % 30) + 1}`,
    })),
    columns: userColumns,
    stickyHeader: true,
    pagination: false,
  },
};

/**
 * Server-side pagination example.
 * Shows how to use totalCount for server-side pagination.
 */
export const ServerSidePagination: Story = {
  args: {
    data: sampleUsers, // Would be current page data from server
    columns: userColumns,
    pagination: true,
    totalCount: 150, // Total records on server
    pageSize: 5,
  },
};

/**
 * Table with conditional cell styling.
 * Status column has color-coded styling.
 */
export const ConditionalStyling: Story = {
  args: {
    data: sampleUsers,
    columns: [
      { key: 'name', label: 'Name', sortable: true },
      { key: 'email', label: 'Email', sortable: true },
      { 
        key: 'status', 
        label: 'Status', 
        sortable: true,
        cellClass: (row: any) => `status-badge status-${row.status.toLowerCase()}`
      },
    ],
    pagination: false,
  },
};
