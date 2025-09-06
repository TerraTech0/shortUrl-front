import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="login-container">
      <div class="login-card">
        <h2>Login to ShortUrl</h2>
        <form (ngSubmit)="onLogin()" #loginForm="ngForm">
          
          <div class="form-group">
            <label for="usernameOrEmail">Username or Email:</label>
            <input 
              type="text" 
              id="usernameOrEmail" 
              name="usernameOrEmail"
              [(ngModel)]="loginData.usernameOrEmail" 
              required 
              #usernameOrEmail="ngModel"
              class="form-control"
              placeholder="Enter username or email">
            <div *ngIf="usernameOrEmail.invalid && usernameOrEmail.touched" class="error">
              Username or Email is required
            </div>
          </div>
          
          <div class="form-group">
            <label for="password">Password:</label>
            <input 
              type="password" 
              id="password" 
              name="password"
              [(ngModel)]="loginData.password" 
              required 
              #password="ngModel"
              class="form-control">
            <div *ngIf="password.invalid && password.touched" class="error">
              Password is required
            </div>
          </div>
          
          <!-- Show error message if login fails -->
          <div *ngIf="errorMessage" class="error-message">
            {{ errorMessage }}
          </div>
          
          <!-- Show loading state -->
          <button type="submit" [disabled]="loginForm.invalid || isLoading" class="btn-primary">
            <span *ngIf="isLoading">Logging in...</span>
            <span *ngIf="!isLoading">Login</span>
          </button>
        </form>
        
        <div class="register-link">
          <p>Don't have an account? 
            <a routerLink="/register">Register here</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginData = {
    usernameOrEmail: '',
    password: ''
  };
  
  isLoading = false;
  errorMessage = '';

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  onLogin() {
    if (this.loginData.usernameOrEmail && this.loginData.password) {
      this.isLoading = true;
      this.errorMessage = '';
      
      // Check if input is email or username
      const isEmail = this.loginData.usernameOrEmail.includes('@');
      
      // Create request object that matches your backend LoginDTO
      const loginRequest = {
        email: isEmail ? this.loginData.usernameOrEmail : '',
        username: !isEmail ? this.loginData.usernameOrEmail : '',
        password: this.loginData.password
      };
      
      console.log('Sending login request:', loginRequest);
      
      this.authService.login(loginRequest).subscribe({
        next: (response) => {
          console.log('Login successful:', response);
          this.isLoading = false;
          
          // Wait for token storage and verify
          setTimeout(() => {
            const token = this.authService.getToken();
            const directToken = localStorage.getItem('token');
            
            console.log('=== NAVIGATION CHECK ===');
            console.log('Token from authService:', token);
            console.log('Token from localStorage:', directToken);
            console.log('Tokens match:', token === directToken);
            console.log('Can navigate:', !!token);
            
            if (token) {
              console.log('✅ Navigating to home with token');
              this.router.navigate(['/home']);
            } else {
              console.log('❌ No token, staying on login');
              this.errorMessage = 'Login failed - token not stored';
            }
          }, 200); // Increased delay
        },
        error: (error) => {
          console.error('Login failed:', error);
          console.error('Error details:', {
            status: error.status,
            statusText: error.statusText,
            message: error.message,
            body: error.error
          });
          
          this.isLoading = false;
          
          // Handle different error types
          if (error.status === 0) {
            this.errorMessage = 'Cannot connect to server. Please check if the backend is running.';
          } else if (error.status === 400) {
            this.errorMessage = 'Invalid username/email or password.';
          } else if (error.status === 401) {
            this.errorMessage = 'Invalid credentials. Please try again.';
          } else if (error.status === 404) {
            this.errorMessage = 'User not found.';
          } else {
            this.errorMessage = error.error?.message || 'Login failed. Please try again.';
          }
        }
      });
    }
  }
}