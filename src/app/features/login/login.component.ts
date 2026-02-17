import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  loading = false;
  submitted = false;
  returnUrl: string = '';
  error: string = '';
  hidePassword = true;

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService
  ) {
    // AUTHENTICATION DISABLED - Always redirect to main menu
    this.router.navigate(['/main-menu']);

    /* ORIGINAL AUTHENTICATION CODE - COMMENTED OUT
    // Redirect to main menu if already logged in
    if (this.authService.currentUserValue) {
      this.router.navigate(['/main-menu']);
    }
    */
  }

  ngOnInit(): void {
    this.loginForm = this.formBuilder.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });

    // Get return URL from route parameters or default to '/main-menu'
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/main-menu';
  }

  get f() {
    return this.loginForm.controls;
  }

  onSubmit(): void {
    // AUTHENTICATION DISABLED - Redirect directly to main menu without login
    this.router.navigate(['/main-menu']);

    /* ORIGINAL AUTHENTICATION CODE - COMMENTED OUT
    this.submitted = true;
    this.error = '';

    // Stop if form is invalid
    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;
    this.authService.login(this.f['username'].value, this.f['password'].value)
      .subscribe({
        next: () => {
          this.router.navigate([this.returnUrl]);
        },
        error: error => {
          this.error = error.message || 'Login failed. Please try again.';
          this.loading = false;
        }
      });
    */
  }

  togglePasswordVisibility(): void {
    this.hidePassword = !this.hidePassword;
  }
}
