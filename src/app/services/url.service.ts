import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { isPlatformBrowser } from '@angular/common';
import { AuthService } from './auth.service';

export interface UrlRequest {
  originalUrl: string;
  title?: string;
  alias?: string;
}

export interface UrlResponse {
  id: number;
  originalUrl: string;
  shortUrl: string;
  createdAt: string;
  clickCount: number;
}

export interface ApiResponse {
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class UrlService {
  private apiUrl = 'http://localhost:8080/api/v1/url';

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    
    // DEBUG LOGS
    console.log('=== HEADER DEBUG ===');
    console.log('Raw token from authService:', token);
    console.log('Token type:', typeof token);
    console.log('Token length:', token ? token.length : 0);
    
    const authHeader = token ? `Bearer ${token}` : '';
    console.log('Final auth header:', authHeader);
    
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': authHeader
    });
    
    console.log('Headers object:', headers.get('Authorization'));
    return headers;
  }

  shortenUrl(urlData: UrlRequest): Observable<string> {
    const url = `${this.apiUrl}/shorten`;
    
    console.log('=== URL SERVICE DEBUG ===');
    console.log('Making request to:', url);
    
    // Get token and create headers
    const token = this.authService.getToken();
    console.log('Token for request:', token ? `${token.substring(0, 20)}...` : 'NULL');
    
    if (!token) {
      console.log('❌ NO TOKEN in URL Service');
      return throwError(() => new Error('No authentication token'));
    }
    
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
    
    console.log('Request headers created');
    console.log('Authorization header:', headers.get('Authorization')?.substring(0, 30) + '...');
    console.log('Request body:', urlData);
    
    return this.http.post(url, urlData, { headers, responseType: 'text' }).pipe(
      tap(response => {
        console.log('✅ URL Service - Response received:', response);
      }),
      catchError((error: HttpErrorResponse) => {
        console.log('❌ URL Service - Request failed');
        console.log('Status:', error.status);
        console.log('Status Text:', error.statusText);
        console.log('Error body:', error.error);
        console.log('Full error:', error);
        return throwError(() => error);
      })
    );
  }

  getAllUrls(userId: number): Observable<UrlResponse[]> {
    const url = `${this.apiUrl}/get-all/${userId}`;
    const headers = this.getAuthHeaders();
    
    return this.http.get<UrlResponse[]>(url, { headers }).pipe(
      tap(response => {
        console.log('URLs retrieved successfully:', response);
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('Failed to retrieve URLs:', error);
        return throwError(() => error);
      })
    );
  }

  deleteUrl(urlId: number): Observable<ApiResponse> {
    const url = `${this.apiUrl}/delete/${urlId}`;
    const headers = this.getAuthHeaders();
    
    return this.http.delete<ApiResponse>(url, { headers }).pipe(
      tap(response => {
        console.log('URL deleted successfully:', response);
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('Failed to delete URL:', error);
        return throwError(() => error);
      })
    );
  }

  deleteAllUrls(userId: number): Observable<ApiResponse> {
    const url = `${this.apiUrl}/delete-all/${userId}`;
    const headers = this.getAuthHeaders();
    
    return this.http.delete<ApiResponse>(url, { headers }).pipe(
      tap(response => {
        console.log('All URLs deleted successfully:', response);
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('Failed to delete all URLs:', error);
        return throwError(() => error);
      })
    );
  }
}