import { Injectable } from '@angular/core';

export interface DisplayColumn {
  value: string;
  label: string;
  checked: boolean;
  category?: string;
}

/**
 * Interface for display options configuration (message limits, station/aircraft designation preferences)
 */
export interface DisplayOptions {
  messageLimit: string;
  stationDesignation: 'ICAO' | 'IATA';
  aircraftDesignation: 'registration' | 'tailNumber';
}

/**
 * Service to provide common display column configurations and display options across alert query components.
 * This ensures consistency in optional column selections and display preferences across different report types.
 */
@Injectable({
  providedIn: 'root'
})
export class DisplayColumnsService {

  /**
   * Get the standard set of optional display columns used across alert query reports.
   * These columns cover common data points like flight information, aircraft details,
   * station information, and operational data.
   * 
   * @param defaultChecked Array of column values that should be checked by default
   * @returns Array of DisplayColumn objects
   */
  getStandardColumns(defaultChecked: string[] = ['flightNumber', 'aircraftRegistration']): DisplayColumn[] {
    const columns: DisplayColumn[] = [
      // Message/Alert Information
      { value: 'messageClass', label: 'Message Class', checked: false, category: 'message' },
      { value: 'openIndicator', label: 'Open Indicator', checked: false, category: 'message' },
      { value: 'closedDateTime', label: 'Closed Date/Time', checked: false, category: 'message' },
      { value: 'statusCode', label: 'Status Code', checked: false, category: 'message' },
      
      // Flight Information
      { value: 'flightDate', label: 'Flight Date', checked: false, category: 'flight' },
      { value: 'flightNumber', label: 'Flight Number', checked: false, category: 'flight' },
      { value: 'flightLeg', label: 'Flight Leg', checked: false, category: 'flight' },
      { value: 'launchStage', label: 'Launch Stage', checked: false, category: 'flight' },
      
      // Aircraft Information
      { value: 'aircraftTailNumber', label: 'Aircraft Tail Number', checked: false, category: 'aircraft' },
      { value: 'aircraftRegistration', label: 'Aircraft Registration', checked: false, category: 'aircraft' },
      { value: 'aircraftFleetSeries', label: 'Aircraft Fleet/Series', checked: false, category: 'aircraft' },
      { value: 'equipmentType', label: 'Equipment Type', checked: false, category: 'aircraft' },
      
      // Station Information
      { value: 'stationIATA', label: 'Station (IATA)', checked: false, category: 'station' },
      { value: 'stationICAO', label: 'Station (ICAO)', checked: false, category: 'station' },
      { value: 'originStationIATA', label: 'Origin Station (IATA)', checked: false, category: 'station' },
      { value: 'originStationICAO', label: 'Origin Station (ICAO)', checked: false, category: 'station' },
      { value: 'destinationStationIATA', label: 'Destination Station (IATA)', checked: false, category: 'station' },
      { value: 'destinationStationICAO', label: 'Destination Station (ICAO)', checked: false, category: 'station' },
      
      // Gate and Ramp Information
      { value: 'gate', label: 'Gate', checked: false, category: 'gate' },
      { value: 'departureGate', label: 'Departure Gate', checked: false, category: 'gate' },
      { value: 'arrivalGate', label: 'Arrival Gate', checked: false, category: 'gate' },
      { value: 'departureRampZone', label: 'Departure Ramp Zone', checked: false, category: 'gate' },
      { value: 'arrivalRampZone', label: 'Arrival Ramp Zone', checked: false, category: 'gate' },
      
      // Additional Information
      { value: 'comments', label: 'Comments', checked: false, category: 'other' }
    ];

    // Set default checked columns
    columns.forEach(col => {
      if (defaultChecked.includes(col.value)) {
        col.checked = true;
      }
    });

    return columns;
  }

  /**
   * Get columns specific to alert-type reports (adds alert-specific fields)
   * 
   * @param defaultChecked Array of column values that should be checked by default
   * @returns Array of DisplayColumn objects including alert-specific columns
   */
  getAlertColumns(defaultChecked: string[] = ['aircraftRegistration']): DisplayColumn[] {
    const standardColumns = this.getStandardColumns(defaultChecked);
    
    // Add alert-specific columns
    const alertColumns: DisplayColumn[] = [
      { value: 'station', label: 'Station', checked: false, category: 'alert' },
      { value: 'organization', label: 'Organization', checked: false, category: 'alert' },
      { value: 'acknowledgedBy', label: 'Acknowledged By', checked: false, category: 'alert' },
      { value: 'acknowledgedAt', label: 'Acknowledged At', checked: false, category: 'alert' }
    ];

    // Merge alert columns with standard columns (remove duplicates)
    const allColumns = [...alertColumns, ...standardColumns];
    const uniqueColumns = allColumns.filter((col, index, self) => 
      index === self.findIndex(c => c.value === col.value)
    );

    return uniqueColumns;
  }

  /**
   * Get columns by category
   * 
   * @param category The category to filter by
   * @param defaultChecked Array of column values that should be checked by default
   * @returns Array of DisplayColumn objects filtered by category
   */
  getColumnsByCategory(category: string, defaultChecked: string[] = []): DisplayColumn[] {
    return this.getStandardColumns(defaultChecked).filter(col => col.category === category);
  }

  /**
   * Helper method to toggle all columns on/off
   * 
   * @param columns Array of columns to toggle
   * @param checked Whether to check or uncheck all columns
   * @returns Updated array of columns
   */
  toggleAllColumns(columns: DisplayColumn[], checked: boolean): DisplayColumn[] {
    return columns.map(col => ({ ...col, checked }));
  }

  /**
   * Helper method to get currently checked column values
   * 
   * @param columns Array of columns
   * @returns Array of checked column values
   */
  getCheckedColumnValues(columns: DisplayColumn[]): string[] {
    return columns.filter(col => col.checked).map(col => col.value);
  }

  /**
   * Get default display options configuration
   * 
   * @returns Default DisplayOptions object with standard values
   */
  getDefaultDisplayOptions(): DisplayOptions {
    return {
      messageLimit: '',
      stationDesignation: 'ICAO',
      aircraftDesignation: 'registration'
    };
  }

  /**
   * Get display options for alert-specific components
   * Uses 'alertLimit' naming convention for alerts instead of 'messageLimit'
   * 
   * @returns Default DisplayOptions object for alert components
   */
  getAlertDisplayOptions(): DisplayOptions {
    return {
      messageLimit: '', // Can be used as 'alertLimit' in alert components
      stationDesignation: 'ICAO',
      aircraftDesignation: 'registration'
    };
  }
}
