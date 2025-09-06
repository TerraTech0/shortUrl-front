import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="register-container">
      <div class="register-card">
        <h2>Create Account</h2>
        <form (ngSubmit)="onRegister()" #registerForm="ngForm">
          <div class="form-group">
            <label for="username">Username:</label>
            <input 
              type="text" 
              id="username" 
              name="username"
              [(ngModel)]="registerData.username" 
              required 
              #username="ngModel"
              class="form-control">
            <div *ngIf="username.invalid && username.touched" class="error">
              Username is required
            </div>
          </div>

          <div class="form-group">
            <label for="email">Email:</label>
            <input 
              type="email" 
              id="email" 
              name="email"
              [(ngModel)]="registerData.email" 
              required 
              email
              #email="ngModel"
              class="form-control">
            <div *ngIf="email.invalid && email.touched" class="error">
              <span *ngIf="email.errors?.['required']">Email is required</span>
              <span *ngIf="email.errors?.['email']">Please enter a valid email</span>
            </div>
          </div>
          
          <div class="form-group">
            <label for="password">Password:</label>
            <input 
              type="password" 
              id="password" 
              name="password"
              [(ngModel)]="registerData.password" 
              required 
              minlength="6"
              #password="ngModel"
              class="form-control">
            <div *ngIf="password.invalid && password.touched" class="error">
              <span *ngIf="password.errors?.['required']">Password is required</span>
              <span *ngIf="password.errors?.['minlength']">Password must be at least 6 characters</span>
            </div>
          </div>

          <div class="form-group">
            <label for="confirmPassword">Confirm Password:</label>
            <input 
              type="password" 
              id="confirmPassword" 
              name="confirmPassword"
              [(ngModel)]="registerData.confirmPassword" 
              required 
              #confirmPassword="ngModel"
              class="form-control">
            <div *ngIf="confirmPassword.invalid && confirmPassword.touched" class="error">
              Confirm password is required
            </div>
            <div *ngIf="registerData.password !== registerData.confirmPassword && confirmPassword.touched" class="error">
              Passwords do not match
            </div>
          </div>

          <!-- Error message display -->
          <div *ngIf="errorMessage" class="error-message">
            {{ errorMessage }}
          </div>

          <!-- Success message display -->
          <div *ngIf="successMessage" class="success-message">
            {{ successMessage }}
          </div>
          
          <button 
            type="submit" 
            [disabled]="registerForm.invalid || registerData.password !== registerData.confirmPassword || isLoading" 
            class="btn-primary">
            <span *ngIf="isLoading">Creating Account...</span>
            <span *ngIf="!isLoading">Register</span>
          </button>
        </form>
        
        <div class="login-link">
          <p>Already have an account? 
            <a routerLink="/login">Login here</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  registerData = {
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  };

  isLoading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}
// Update the success/error handling in register component
onRegister() {
    if (this.registerData.password !== this.registerData.confirmPassword) {
        this.errorMessage = 'Passwords do not match!';
        return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    // Create the request object (excluding confirmPassword)
    const registrationRequest = {
        username: this.registerData.username,
        email: this.registerData.email,
        password: this.registerData.password
    };

    console.log('Sending registration request:', registrationRequest);

    this.authService.register(registrationRequest).subscribe({
        next: (response) => {
        console.log('Registration successful:', response);
        this.isLoading = false;
        this.successMessage = response.message; // Use the message from backend
        
        setTimeout(() => {
            this.router.navigate(['/login']); // Go to login after registration
        }, 2000);
        },
        error: (error) => {
        console.error('Registration failed:', error);
        this.isLoading = false;
        
        if (error.status === 0) {
            this.errorMessage = 'Cannot connect to server. Please check if the backend is running.';
        } else {
            this.errorMessage = error.error?.message || 'Registration failed. Please try again.';
        }
        }
    });
    }
}