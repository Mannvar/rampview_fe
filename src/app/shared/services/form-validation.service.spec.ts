import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { FormValidationService } from './form-validation.service';

describe('FormValidationService', () => {
  let service: FormValidationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FormValidationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getErrorMessage', () => {
    it('should return empty string for valid control', () => {
      const control = new FormControl('test');
      expect(service.getErrorMessage(control)).toBe('');
    });

    it('should return error message even for untouched controls', () => {
      const control = new FormControl('', Validators.required);
      // Service doesn't check touched state, returns message if error exists
      expect(service.getErrorMessage(control)).toBe('This field is required');
    });

    it('should return default error message for required field', () => {
      const control = new FormControl('', Validators.required);
      control.markAsTouched();
      expect(service.getErrorMessage(control)).toBe('This field is required');
    });

    it('should return custom error message when provided', () => {
      const control = new FormControl('', Validators.required);
      control.markAsTouched();
      const message = service.getErrorMessage(control, 'Email');
      expect(message).toBe('Email is required');
    });

    it('should interpolate dynamic values in error messages', () => {
      const control = new FormControl('ab', Validators.minLength(5));
      control.markAsTouched();
      const message = service.getErrorMessage(control);
      expect(message).toBe('This field must be at least 5 characters');
    });
  });

  describe('emailValidator', () => {
    it('should validate correct email addresses', () => {
      const validator = service.emailValidator();
      const control = new FormControl('test@example.com');
      expect(validator(control)).toBeNull();
    });

    it('should invalidate incorrect email addresses', () => {
      const validator = service.emailValidator();
      const control = new FormControl('invalid-email');
      expect(validator(control)).toEqual({ email: true });
    });

    it('should allow empty values', () => {
      const validator = service.emailValidator();
      const control = new FormControl('');
      expect(validator(control)).toBeNull();
    });
  });

  describe('phoneValidator', () => {
    it('should validate US phone numbers', () => {
      const validator = service.phoneValidator();
      const validNumbers = [
        '1234567890',
        '123-456-7890',
        '(123) 456-7890'
      ];

      validNumbers.forEach(phone => {
        const control = new FormControl(phone);
        const result = validator(control);
        expect(result).toBeNull();
      });
    });

    it('should invalidate incorrect phone numbers', () => {
      const validator = service.phoneValidator();
      const control = new FormControl('123');
      expect(validator(control)).toEqual({ phone: true });
    });
  });

  describe('urlValidator', () => {
    it('should validate correct URLs', () => {
      const validator = service.urlValidator();
      const validUrls = [
        'https://example.com',
        'http://test.co.uk',
        'example.com/path'
      ];

      validUrls.forEach(url => {
        const control = new FormControl(url);
        expect(validator(control)).toBeNull();
      });
    });

    it('should invalidate incorrect URLs', () => {
      const validator = service.urlValidator();
      const control = new FormControl('not a url');
      expect(validator(control)).toEqual({ url: true });
    });
  });

  describe('alphanumericValidator', () => {
    it('should validate alphanumeric strings', () => {
      const validator = service.alphanumericValidator();
      const control = new FormControl('Test123');
      expect(validator(control)).toBeNull();
    });

    it('should invalidate strings with special characters', () => {
      const validator = service.alphanumericValidator();
      const control = new FormControl('Test@123');
      expect(validator(control)).toEqual({ alphanumeric: true });
    });
  });

  describe('noWhitespaceValidator', () => {
    it('should validate strings without whitespace', () => {
      const validator = service.noWhitespaceValidator();
      const control = new FormControl('NoSpaces');
      expect(validator(control)).toBeNull();
    });

    it('should invalidate strings with leading/trailing whitespace', () => {
      const validator = service.noWhitespaceValidator();
      const control = new FormControl(' HasSpace ');
      expect(validator(control)).toEqual({ noWhitespace: true });
    });
  });

  describe('getAriaAttributes', () => {
    it('should return aria-invalid=true for invalid touched control', () => {
      const control = new FormControl('', Validators.required);
      control.markAsTouched();
      const attrs = service.getAriaAttributes(control, 'error-1');
      expect(attrs['aria-invalid']).toBe('true');
      expect(attrs['aria-describedby']).toBe('error-1');
    });

    it('should return empty object for valid control', () => {
      const control = new FormControl('test');
      const attrs = service.getAriaAttributes(control, 'error-1');
      expect(Object.keys(attrs).length).toBe(0);
    });
  });

  describe('formatErrorForScreenReader', () => {
    it('should prefix message with "Error:"', () => {
      const formatted = service.formatErrorForScreenReader('Field is required');
      expect(formatted).toBe('Error: Field is required');
    });
  });

  describe('validateAllFormFields', () => {
    it('should mark all fields as touched', () => {
      const form = new FormGroup({
        email: new FormControl('', Validators.required),
        name: new FormControl('', Validators.required)
      });

      service.validateAllFormFields(form);
      
      expect(form.get('email')?.touched).toBe(true);
      expect(form.get('name')?.touched).toBe(true);
    });

    it('should return true for valid form', () => {
      const form = new FormGroup({
        email: new FormControl('test@test.com', Validators.required)
      });

      const isValid = service.validateAllFormFields(form);
      expect(isValid).toBe(true);
    });

    it('should return false for invalid form', () => {
      const form = new FormGroup({
        email: new FormControl('', Validators.required)
      });

      const isValid = service.validateAllFormFields(form);
      expect(isValid).toBe(false);
    });
  });
});
