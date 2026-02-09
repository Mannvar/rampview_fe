import { Injectable } from '@angular/core';
import { AbstractControl, ValidatorFn, ValidationErrors } from '@angular/forms';

/**
 * Enhanced FormValidationService with accessibility support
 * 
 * Provides:
 * - Custom validators with clear error messages
 * - Accessibility-friendly error formatting
 * - Common validation patterns (email, phone, URL, etc.)
 * - Domain-specific validators (station codes, flight numbers)
 */
@Injectable({
  providedIn: 'root'
})
export class FormValidationService {
  /**
   * Validates station code format (3 uppercase letters)
   */
  stationCode(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      const valid = /^[A-Z]{3}$/.test(control.value);
      return valid ? null : { stationCode: true };
    };
  }

  /**
   * Validates flight number format (1-4 digits)
   */
  flightNumber(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      const valid = /^\d{1,4}$/.test(control.value);
      return valid ? null : { flightNumber: true };
    };
  }

  /**
   * Validates date range (start date must be before end date)
   * @param startField Name of the start date field
   * @param endField Name of the end date field
   */
  dateRange(startField: string, endField: string): ValidatorFn {
    return (formGroup: AbstractControl): ValidationErrors | null => {
      const start = formGroup.get(startField)?.value;
      const end = formGroup.get(endField)?.value;
      
      if (!start || !end) return null;
      
      const startDate = new Date(start);
      const endDate = new Date(end);
      
      return startDate < endDate ? null : { dateRange: true };
    };
  }

  /**
   * Gets a user-friendly error message for a form control
   * @param control The form control to check
   * @param fieldName The display name of the field
   * @returns Error message string or empty string if no errors
   */
  getErrorMessage(control: AbstractControl | null, fieldName: string = 'This field'): string {
    if (!control?.errors) return '';
    
    const errors = control.errors;
    
    if (errors['required']) {
      return `${fieldName} is required`;
    }
    if (errors['email']) {
      return `${fieldName} must be a valid email`;
    }
    if (errors['pattern']) {
      return `${fieldName} format is invalid`;
    }
    if (errors['minlength']) {
      return `${fieldName} must be at least ${errors['minlength'].requiredLength} characters`;
    }
    if (errors['maxlength']) {
      return `${fieldName} must not exceed ${errors['maxlength'].requiredLength} characters`;
    }
    if (errors['min']) {
      return `${fieldName} must be at least ${errors['min'].min}`;
    }
    if (errors['max']) {
      return `${fieldName} must not exceed ${errors['max'].max}`;
    }
    if (errors['stationCode']) {
      return 'Station code must be 3 uppercase letters';
    }
    if (errors['flightNumber']) {
      return 'Flight number must be 1-4 digits';
    }
    if (errors['dateRange']) {
      return 'End date must be after start date';
    }
    if (errors['phone']) {
      return 'Please enter a valid phone number';
    }
    if (errors['url']) {
      return 'Please enter a valid URL';
    }
    if (errors['alphanumeric']) {
      return 'Only letters and numbers are allowed';
    }
    if (errors['noWhitespace']) {
      return 'Whitespace is not allowed';
    }
    
    return `${fieldName} is invalid`;
  }

  /**
   * Email validator with improved regex
   */
  emailValidator(): ValidatorFn {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      const valid = emailRegex.test(control.value);
      return valid ? null : { email: true };
    };
  }

  /**
   * Phone number validator (US format)
   * Accepts: (123) 456-7890, 123-456-7890, 1234567890
   */
  phoneValidator(): ValidatorFn {
    const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      const valid = phoneRegex.test(control.value);
      return valid ? null : { phone: true };
    };
  }

  /**
   * URL validator
   */
  urlValidator(): ValidatorFn {
    const urlRegex = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      const valid = urlRegex.test(control.value);
      return valid ? null : { url: true };
    };
  }

  /**
   * Alphanumeric validator (letters and numbers only)
   */
  alphanumericValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      const valid = /^[a-zA-Z0-9]*$/.test(control.value);
      return valid ? null : { alphanumeric: true };
    };
  }

  /**
   * No whitespace validator
   */
  noWhitespaceValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      const valid = (control.value || '').trim().length === control.value.length;
      return valid ? null : { noWhitespace: true };
    };
  }

  /**
   * Get ARIA attributes for form control
   * Returns aria-invalid and aria-describedby for accessibility
   */
  getAriaAttributes(control: AbstractControl | null, errorId: string): { [key: string]: string } {
    if (!control) {
      return {};
    }

    const attrs: { [key: string]: string } = {};

    if (control.invalid && control.touched) {
      attrs['aria-invalid'] = 'true';
      attrs['aria-describedby'] = errorId;
    }

    return attrs;
  }

  /**
   * Format error message for screen readers
   * Adds "Error:" prefix for clear announcement
   */
  formatErrorForScreenReader(message: string): string {
    return `Error: ${message}`;
  }

  /**
   * Validate all controls in a form group
   * Returns true if all controls are valid
   */
  validateAllFormFields(formGroup: AbstractControl): boolean {
    if (formGroup instanceof AbstractControl) {
      Object.keys((formGroup as any).controls || {}).forEach(field => {
        const control = (formGroup as any).get(field);
        control.markAsTouched({ onlySelf: true });

        if (control.controls) {
          this.validateAllFormFields(control);
        }
      });
    }

    return formGroup.valid;
  }
}
