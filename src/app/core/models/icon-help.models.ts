export interface IconHelpItem {
  id: string;
  icon?: string;
  description: string;
  tip: string;
  category: IconCategory;
  type: string; // e.g., 'Aircraft Alert', 'Flight Alert', 'Station Alert'
}

export enum IconCategory {
  ALERTS = 'Alerts',
  ACTIVITIES = 'Activities',
  EXCEPTIONS = 'Exceptions'
}

export interface IconHelpResponse {
  items: IconHelpItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  category?: IconCategory;
}

export interface IconHelpFilter {
  category?: IconCategory;
  searchTerm?: string;
  page: number;
  pageSize: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
