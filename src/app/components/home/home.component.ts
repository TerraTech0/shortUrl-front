/* filepath: c:\Users\user\IdeaProjects\angular-applications\shortUrl-front\src\app\components\home\home.component.ts */
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="home-container">
      <nav class="navbar">
        <h1>ShortUrl App</h1>
        <button (click)="logout()" class="logout-btn">Logout</button>
      </nav>
      
      <div class="content">
        <div class="welcome-section">
          <h2>Welcome to ShortUrl!</h2>
          <p>Shorten your long URLs into easy-to-share links</p>
        </div>
        
        <div class="url-shortener">
          <h3>Shorten a URL</h3>
          <form (ngSubmit)="shortenUrl()" #urlForm="ngForm" class="url-form">
            <div class="input-group">
              <input 
                type="url" 
                name="originalUrl"
                [(ngModel)]="urlData.originalUrl" 
                placeholder="Enter your long URL here..."
                required 
                #originalUrl="ngModel"
                class="url-input">
              <button type="submit" [disabled]="urlForm.invalid" class="shorten-btn">
                Shorten
              </button>
            </div>
            <div *ngIf="originalUrl.invalid && originalUrl.touched" class="error">
              Please enter a valid URL
            </div>
          </form>
          
          <div *ngIf="urlData.shortUrl" class="result-section">
            <h4>Your shortened URL:</h4>
            <div class="result-url">
              <input 
                type="text" 
                [value]="urlData.shortUrl" 
                readonly 
                class="short-url-input"
                #shortUrlInput>
              <button (click)="copyToClipboard(shortUrlInput)" class="copy-btn">
                Copy
              </button>
            </div>
          </div>
          
          <div *ngIf="urlHistory.length > 0" class="history-section">
            <h4>Your Recent URLs:</h4>
            <div class="url-list">
              <div *ngFor="let url of urlHistory" class="url-item">
                <div class="url-info">
                  <p class="original">{{ url.original }}</p>
                  <p class="short">{{ url.short }}</p>
                </div>
                <button (click)="copyUrl(url.short)" class="copy-small-btn">
                  Copy
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  urlData = {
    originalUrl: '',
    shortUrl: ''
  };

  urlHistory: Array<{original: string, short: string}> = [];

  constructor(private router: Router) {}

  shortenUrl() {
    if (this.urlData.originalUrl) {
      // TODO: Replace with actual API call to your backend
      const shortCode = this.generateShortCode();
      this.urlData.shortUrl = `https://short.ly/${shortCode}`;
      
      // Add to history
      this.urlHistory.unshift({
        original: this.urlData.originalUrl,
        short: this.urlData.shortUrl
      });
      
      // Keep only last 5 URLs
      if (this.urlHistory.length > 5) {
        this.urlHistory = this.urlHistory.slice(0, 5);
      }
      
      console.log('URL shortened:', this.urlData);
    }
  }

  generateShortCode(): string {
    // Simple random string generator (replace with actual backend logic)
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  copyToClipboard(input: HTMLInputElement) {
    input.select();
    document.execCommand('copy');
    alert('URL copied to clipboard!');
  }

  copyUrl(url: string) {
    navigator.clipboard.writeText(url).then(() => {
      alert('URL copied to clipboard!');
    });
  }

  logout() {
    // TODO: Add actual logout logic here
    this.router.navigate(['/login']);
  }
}