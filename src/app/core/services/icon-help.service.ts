import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { 
  IconHelpItem, 
  IconHelpResponse, 
  IconHelpFilter,
  IconCategory 
} from '../models/icon-help.models';

@Injectable({
  providedIn: 'root'
})
export class IconHelpService {
  private apiUrl = `${environment.apiUrl}/icon-help`;

  constructor(private http: HttpClient) {}

  /**
   * Get icon help items with pagination and filtering
   */
  getIconHelp(filter: IconHelpFilter): Observable<IconHelpResponse> {
    let params = new HttpParams()
      .set('page', filter.page.toString())
      .set('pageSize', filter.pageSize.toString());

    if (filter.category) {
      params = params.set('category', filter.category);
    }

    if (filter.searchTerm) {
      params = params.set('search', filter.searchTerm);
    }

    if (filter.sortBy) {
      params = params.set('sortBy', filter.sortBy);
    }

    if (filter.sortOrder) {
      params = params.set('sortOrder', filter.sortOrder);
    }

    return this.http.get<any>(this.apiUrl, { params })
      .pipe(
        map(response => {
          // Backend returns: { success, data: { items, total, page, pageSize, totalPages } }
          return response.data;
        }),
        catchError(error => {
          console.error('Error fetching icon help:', error);
          // Return empty response on error
          return of({
            items: [],
            totalCount: 0,
            page: filter.page,
            pageSize: filter.pageSize,
            totalPages: 0
          });
        })
      );
  }

  /**
   * Get icon help items by category
   */
  getIconHelpByCategory(category: IconCategory, page: number = 1, pageSize: number = 10): Observable<IconHelpResponse> {
    return this.getIconHelp({ category, page, pageSize });
  }

  /**
   * Search icon help items
   */
  searchIconHelp(searchTerm: string, page: number = 1, pageSize: number = 10): Observable<IconHelpResponse> {
    return this.getIconHelp({ searchTerm, page, pageSize });
  }
}
