import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UrlService, UrlRequest } from '../../services/url.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-url-shortener',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="shortener-container">
      <div class="shortener-card">
        <h2>Shorten Your URL</h2>
        
        <form (ngSubmit)="onShortenUrl()" #shortenForm="ngForm">
          <div class="form-group">
            <label for="originalUrl">Original URL:</label>
            <input 
              type="url" 
              id="originalUrl" 
              name="originalUrl"
              [(ngModel)]="urlData.originalUrl" 
              required 
              #originalUrl="ngModel"
              class="form-control"
              placeholder="https://example.com">
            <div *ngIf="originalUrl.invalid && originalUrl.touched" class="error">
              Please enter a valid URL
            </div>
          </div>

          <!-- <div class="form-group">
            <label for="title">Title (Optional):</label>
            <input 
              type="text" 
              id="title" 
              name="title"
              [(ngModel)]="urlData.title" 
              #title="ngModel"
              class="form-control"
              placeholder="My Website">
          </div>

          <div class="form-group">
            <label for="alias">Custom Alias (Optional):</label>
            <input 
              type="text" 
              id="alias" 
              name="alias"
              [(ngModel)]="urlData.alias" 
              #alias="ngModel"
              class="form-control"
              placeholder="my-custom-link">
          </div> -->

          <div *ngIf="errorMessage" class="error-message">
            {{ errorMessage }}
          </div>

          <div *ngIf="successMessage" class="success-message">
            {{ successMessage }}
          </div>

          <div *ngIf="shortUrl" class="result-container">
            <label>Your Short URL:</label>
            <div class="short-url-result">
              <input 
                type="text" 
                [value]="shortUrl" 
                readonly 
                class="form-control"
                #shortUrlInput>
              <button type="button" (click)="copyToClipboard()" class="btn-copy">
                Copy
              </button>
            </div>
          </div>
          
          <button 
            type="submit" 
            [disabled]="shortenForm.invalid || isLoading" 
            class="btn-primary">
            <span *ngIf="isLoading">Shortening...</span>
            <span *ngIf="!isLoading">Shorten URL</span>
          </button>
        </form>
        
        <div class="action-links">
          <button (click)="logout()" class="btn-logout">
            Logout
          </button>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./url-shortener.component.css']
})
export class UrlShortenerComponent implements OnInit {
  urlData: UrlRequest = {
    originalUrl: '',
    title: '',
    alias: ''
  };
  
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  shortUrl = '';

  constructor(
    private urlService: UrlService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.testAuth();
    
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
    }
  }

  testAuth() {
    console.log('=== AUTH TEST ===');
    console.log('Token exists:', !!this.authService.getToken());
    console.log('Token value:', this.authService.getToken());
    console.log('Is logged in:', this.authService.isLoggedIn());
    console.log('Current user:', this.authService.getCurrentUser());
  }

  onShortenUrl() {
    if (this.urlData.originalUrl) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';
      this.shortUrl = '';

      this.urlService.shortenUrl(this.urlData).subscribe({
        next: (response) => {
          console.log('✅ SUCCESS - Response received:', response);
          this.isLoading = false;
          this.shortUrl = response;
          this.successMessage = 'URL shortened successfully!';
          
          this.urlData = {
            originalUrl: '',
            title: '',
            alias: ''
          };
        },
        error: (error) => {
          console.log('❌ ERROR - Frontend error:', error);
          console.log('Error status:', error.status);
          console.log('Error message:', error.message);
          console.log('Error body:', error.error);
          this.isLoading = false;
          
          if (error.status === 401) {
            this.errorMessage = 'Session expired. Please login again.';
            this.router.navigate(['/login']);
          } else if (error.status === 0) {
            this.errorMessage = 'Cannot connect to server. Check if backend is running.';
          } else {
            this.errorMessage = error.error || 'Failed to shorten URL. Please try again.';
          }
        }
      });
    }
  }

  copyToClipboard() {
    navigator.clipboard.writeText(this.shortUrl).then(() => {
      this.successMessage = 'URL copied to clipboard!';
      setTimeout(() => {
        this.successMessage = '';
      }, 2000);
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}