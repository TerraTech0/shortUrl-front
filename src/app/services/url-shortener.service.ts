import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

export interface ShortUrl {
  id: string;
  originalUrl: string;
  shortCode: string;
  shortUrl: string;
  createdAt: Date;
  expiresAt?: Date;
  clickCount: number;
  isActive: boolean;
}

export interface CreateUrlRequest {
  originalUrl: string;
  customAlias?: string;
  expiresAt?: Date;
  isActive?: boolean;
}

export interface CreateUrlResponse {
  success: boolean;
  data?: ShortUrl;
  error?: string;
}

export interface UrlAnalytics {
  totalClicks: number;
  clicksByDate: { date: string; clicks: number }[];
  clicksByCountry: { country: string; clicks: number }[];
  clicksByReferrer: { referrer: string; clicks: number }[];
  lastClickedAt?: Date;
}

@Injectable({
  providedIn: 'root'
})
export class UrlShortenerService {
  private readonly API_BASE_URL = '/api';
  private urlsSubject = new BehaviorSubject<ShortUrl[]>([]);
  public urls$ = this.urlsSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Create a new short URL
   */
  createShortUrl(request: CreateUrlRequest): Observable<CreateUrlResponse> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    return this.http.post<CreateUrlResponse>(`${this.API_BASE_URL}/urls`, request, { headers })
      .pipe(
        map(response => {
          if (response.success && response.data) {
            this.addUrlToList(response.data);
          }
          return response;
        }),
        catchError(error => {
          console.error('Error creating short URL:', error);
          return of({
            success: false,
            error: error.error?.message || 'Failed to create short URL'
          });
        })
      );
  }

  /**
   * Get all URLs for the current user
   */
  getUrls(): Observable<ShortUrl[]> {
    return this.http.get<ShortUrl[]>(`${this.API_BASE_URL}/urls`)
      .pipe(
        map(urls => {
          this.urlsSubject.next(urls);
          return urls;
        }),
        catchError(error => {
          console.error('Error fetching URLs:', error);
          return of([]);
        })
      );
  }

  /**
   * Get a specific URL by ID
   */
  getUrlById(id: string): Observable<ShortUrl | null> {
    return this.http.get<ShortUrl>(`${this.API_BASE_URL}/urls/${id}`)
      .pipe(
        catchError(error => {
          console.error('Error fetching URL:', error);
          return of(null);
        })
      );
  }

  /**
   * Get URL analytics
   */
  getUrlAnalytics(id: string): Observable<UrlAnalytics | null> {
    return this.http.get<UrlAnalytics>(`${this.API_BASE_URL}/urls/${id}/analytics`)
      .pipe(
        catchError(error => {
          console.error('Error fetching analytics:', error);
          return of(null);
        })
      );
  }

  /**
   * Update a URL
   */
  updateUrl(id: string, updates: Partial<ShortUrl>): Observable<CreateUrlResponse> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    return this.http.put<CreateUrlResponse>(`${this.API_BASE_URL}/urls/${id}`, updates, { headers })
      .pipe(
        map(response => {
          if (response.success && response.data) {
            this.updateUrlInList(response.data);
          }
          return response;
        }),
        catchError(error => {
          console.error('Error updating URL:', error);
          return of({
            success: false,
            error: error.error?.message || 'Failed to update URL'
          });
        })
      );
  }

  /**
   * Delete a URL
   */
  deleteUrl(id: string): Observable<{ success: boolean; error?: string }> {
    return this.http.delete<{ success: boolean; error?: string }>(`${this.API_BASE_URL}/urls/${id}`)
      .pipe(
        map(response => {
          if (response.success) {
            this.removeUrlFromList(id);
          }
          return response;
        }),
        catchError(error => {
          console.error('Error deleting URL:', error);
          return of({
            success: false,
            error: error.error?.message || 'Failed to delete URL'
          });
        })
      );
  }

  /**
   * Validate URL format
   */
  isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Generate QR code for a short URL
   */
  generateQRCode(shortUrl: string): Observable<string> {
    return this.http.get<string>(`${this.API_BASE_URL}/urls/qr?url=${encodeURIComponent(shortUrl)}`)
      .pipe(
        catchError(error => {
          console.error('Error generating QR code:', error);
          return of('');
        })
      );
  }

  private addUrlToList(url: ShortUrl): void {
    const currentUrls = this.urlsSubject.value;
    this.urlsSubject.next([url, ...currentUrls]);
  }

  private updateUrlInList(updatedUrl: ShortUrl): void {
    const currentUrls = this.urlsSubject.value;
    const index = currentUrls.findIndex(url => url.id === updatedUrl.id);
    if (index !== -1) {
      currentUrls[index] = updatedUrl;
      this.urlsSubject.next([...currentUrls]);
    }
  }

  private removeUrlFromList(id: string): void {
    const currentUrls = this.urlsSubject.value;
    this.urlsSubject.next(currentUrls.filter(url => url.id !== id));
  }
}