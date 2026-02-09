import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';

@Component({
  selector: 'app-form-error',
  standalone: true,
  imports: [CommonModule, MatFormFieldModule],
  templateUrl: './form-error.component.html',
  styleUrls: ['./form-error.component.scss']
})
export class FormErrorComponent {
  @Input() control: AbstractControl | null = null;
  @Input() fieldName: string = 'This field';

  getErrors(): string[] {
    if (!this.control?.errors) return [];
    
    const errors: string[] = [];
    const errorKeys = Object.keys(this.control.errors);
    
    errorKeys.forEach(key => {
      switch (key) {
        case 'required':
          errors.push(`${this.fieldName} is required`);
          break;
        case 'email':
          errors.push(`${this.fieldName} must be a valid email`);
          break;
        case 'pattern':
          errors.push(`${this.fieldName} format is invalid`);
          break;
        case 'minlength':
          const minLength = this.control!.errors!['minlength'].requiredLength;
          errors.push(`${this.fieldName} must be at least ${minLength} characters`);
          break;
        case 'maxlength':
          const maxLength = this.control!.errors!['maxlength'].requiredLength;
          errors.push(`${this.fieldName} must not exceed ${maxLength} characters`);
          break;
        case 'min':
          const min = this.control!.errors!['min'].min;
          errors.push(`${this.fieldName} must be at least ${min}`);
          break;
        case 'max':
          const max = this.control!.errors!['max'].max;
          errors.push(`${this.fieldName} must not exceed ${max}`);
          break;
        case 'stationCode':
          errors.push('Station code must be 3 uppercase letters');
          break;
        case 'flightNumber':
          errors.push('Flight number must be 1-4 digits');
          break;
        case 'dateRange':
          errors.push('End date must be after start date');
          break;
        default:
          errors.push(`${this.fieldName} is invalid`);
      }
    });
    
    return errors;
  }
}
