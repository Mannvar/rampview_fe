import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  
  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    // AUTHENTICATION DISABLED - Always allow access without checking authentication
    return true;

    /* ORIGINAL AUTHENTICATION CODE - COMMENTED OUT
    const currentUser = this.authService.currentUserValue;
    
    if (currentUser) {
      // Check if route requires specific permission
      const requiredPermission = route.data['permission'];
      
      if (requiredPermission && !this.authService.hasPermission(requiredPermission)) {
        // User doesn't have required permission, redirect to main menu
        this.router.navigate(['/main-menu']);
        return false;
      }
      
      // User is authenticated and has required permission
      return true;
    }

    // Not logged in, redirect to login page with return URL
    this.router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
    return false;
    */
  }
}
