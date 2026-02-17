import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        // Allow icon-help service to handle its own errors (for mock data fallback)
        if (request.url.includes('/icon-help')) {
          return throwError(() => error);
        }

        // AUTHENTICATION DISABLED - No auto-logout on 401 errors
        /* ORIGINAL AUTHENTICATION CODE - COMMENTED OUT
        if (error.status === 401) {
          // Don't auto-logout if the 401 came from the logout endpoint itself
          // or from the login endpoint to prevent infinite loops
          if (!request.url.includes('/auth/logout') && !request.url.includes('/auth/login')) {
            // Auto logout if 401 response returned from API
            this.authService.logout();
          }
        }
        */

        const errorMessage = error.error?.message || error.statusText;
        return throwError(() => new Error(errorMessage));
      })
    );
  }
}
