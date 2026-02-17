import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class EnvironmentService {

  private readonly msnTableHeadersUrl = 'assets/json/msn-table-columnDefs.json';
  private readonly maintenanceEventListTableHeadersUrl = 'assets/json/maintenance-event-List-columnDefs.json';
  private readonly maintenanceEventDetailsDiscrepanciesTableColumnDefsURL = 'assets/json/maintenance-event-details-discrepancies-columnDefs.json';

  constructor() { }

  get acarsMessageList(): any {
    return `/api/v1/rv${environment.api.endpoints.messages.messagesEndpoint}${environment.api.endpoints.messages.acars}`;
  }

}