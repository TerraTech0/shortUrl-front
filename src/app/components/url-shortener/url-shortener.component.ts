import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UrlShortenerService, CreateUrlRequest, ShortUrl } from '../../services/url-shortener.service';

@Component({
  selector: 'app-url-shortener',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './url-shortener.component.html',
  styleUrl: './url-shortener.component.css'
})
export class UrlShortenerComponent {
  originalUrl = signal('');
  customAlias = signal('');
  expirationDate = signal('');
  isActive = signal(true);
  isLoading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');
  createdUrl = signal<ShortUrl | null>(null);
  showAdvancedOptions = signal(false);

  constructor(private urlShortenerService: UrlShortenerService) {}

  onSubmit(): void {
    if (!this.originalUrl().trim()) {
      this.errorMessage.set('Please enter a URL');
      return;
    }

    if (!this.urlShortenerService.isValidUrl(this.originalUrl())) {
      this.errorMessage.set('Please enter a valid URL');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const request: CreateUrlRequest = {
      originalUrl: this.originalUrl(),
      customAlias: this.customAlias().trim() || undefined,
      expiresAt: this.expirationDate() ? new Date(this.expirationDate()) : undefined,
      isActive: this.isActive()
    };

    this.urlShortenerService.createShortUrl(request).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        if (response.success && response.data) {
          this.createdUrl.set(response.data);
          this.successMessage.set('Short URL created successfully!');
          this.resetForm();
        } else {
          this.errorMessage.set(response.error || 'Failed to create short URL');
        }
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set('An error occurred while creating the short URL');
        console.error('Error:', error);
      }
    });
  }

  copyToClipboard(text: string): void {
    navigator.clipboard.writeText(text).then(() => {
      this.successMessage.set('Copied to clipboard!');
      setTimeout(() => this.successMessage.set(''), 3000);
    }).catch(() => {
      this.errorMessage.set('Failed to copy to clipboard');
    });
  }

  resetForm(): void {
    this.originalUrl.set('');
    this.customAlias.set('');
    this.expirationDate.set('');
    this.isActive.set(true);
    this.showAdvancedOptions.set(false);
  }

  toggleAdvancedOptions(): void {
    this.showAdvancedOptions.set(!this.showAdvancedOptions());
  }

  createAnother(): void {
    this.createdUrl.set(null);
    this.successMessage.set('');
    this.errorMessage.set('');
  }
}