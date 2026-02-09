import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

interface IconData {
  iconName: string;
  displayType: string;
  details: string;
  helpText: string;
  grouping: string;
}

@Component({
  selector: 'app-icon-help',
  templateUrl: './icon-help.component.html',
  styleUrls: ['./icon-help.component.scss']
})
export class IconHelpComponent implements OnInit {
  
  iconList: IconData[] = [];
  filteredList: IconData[] = [];
  activeFilter: string = 'all';
  isLoading: boolean = false;
  
  tableColumns: string[] = ['iconName', 'displayType', 'details', 'helpText'];

  activeFilterIndex: number = 0;

  constructor(private httpClient: HttpClient) {}

  ngOnInit(): void {
    this.fetchIconData();
  }

  fetchIconData(): void {
    this.isLoading = true;
    
    const endpoint = `${environment.apiUrl}/icon-help?page=1&pageSize=100`;
    
    this.httpClient.get<any>(endpoint).subscribe({
      next: (apiResponse) => {
        if (apiResponse?.data?.items && Array.isArray(apiResponse.data.items)) {
          this.iconList = apiResponse.data.items.map((item: any) => ({
            iconName: item.icon || item.iconName || item.name,
            displayType: item.category,
            details: item.description,
            helpText: item.usage,
            grouping: item.category
          }));
          
          this.filteredList = [...this.iconList];
          this.isLoading = false;
        } else {
          console.error('Invalid API response structure:', apiResponse);
          this.isLoading = false;
        }
      },
      error: (err) => {
        console.error('Error loading icon help data:', err);
        this.isLoading = false;
      }
    });
  }

  onTabChange(index: number): void {
    const filters = ['all', 'alerts', 'activities', 'exceptions'];
    this.applyFilter(filters[index]);
  }

  getFilterLabel(): string {
    const labels: { [key: string]: string } = {
      'all': 'All Icons',
      'alerts': 'Alert Icons',
      'activities': 'Activity Icons',
      'exceptions': 'Status & System Icons'
    };
    return labels[this.activeFilter] || 'All Icons';
  }

  applyFilter(filterValue: string): void {
    this.activeFilter = filterValue;
    
    if (filterValue === 'all') {
      this.filteredList = [...this.iconList];
    } else if (filterValue === 'alerts') {
      this.filteredList = this.iconList.filter(item => 
        item.grouping?.toLowerCase() === 'alert'
      );
    } else if (filterValue === 'activities') {
      this.filteredList = this.iconList.filter(item => {
        const category = item.grouping?.toLowerCase();
        return category === 'action' || category === 'flight' || category === 'navigation';
      });
    } else if (filterValue === 'exceptions') {
      this.filteredList = this.iconList.filter(item => {
        const category = item.grouping?.toLowerCase();
        return category === 'status' || category === 'system';
      });
    }
  }
}
