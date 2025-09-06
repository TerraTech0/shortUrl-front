import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { isPlatformBrowser } from '@angular/common';

// Fix: Define RegisterRequest interface
export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

// Fix: Remove duplicate and update LoginRequest interface
export interface LoginRequest {
  email: string;
  username: string;
  password: string;
}

// Update to match your backend response
export interface ApiResponse {
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8080/api/v1/auth'; // Updated URL
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    console.log('AuthService initialized with API URL:', this.apiUrl);
  }

  // Make sure your AuthService register method looks like this:
  register(userData: RegisterRequest): Observable<ApiResponse> {
    const url = `${this.apiUrl}/register`;
    console.log('Making registration request to:', url);
    console.log('Request data:', userData);
    
    // Create headers without authorization
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    
    return this.http.post<ApiResponse>(url, userData, { headers }).pipe(
      tap(response => {
        console.log('Registration response received:', response);
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('Registration error details:', {
          status: error.status,
          statusText: error.statusText,
          url: error.url,
          message: error.message,
          error: error.error
        });
        return throwError(() => error);
      })
    );
  }

  // Update your login method to ensure proper storage
  login(credentials: LoginRequest): Observable<ApiResponse> {
    const url = `${this.apiUrl}/login`;
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    
    return this.http.post<ApiResponse>(url, credentials, { headers }).pipe(
      tap(response => {
        console.log('Login response received:', response);
        
        if (response.message && isPlatformBrowser(this.platformId)) {
          // Clean the token (remove any extra whitespace)
          const cleanToken = response.message.trim();
          console.log('Storing clean token:', cleanToken);
          
          localStorage.setItem('token', cleanToken);
          
          // Verify storage immediately
          const storedToken = localStorage.getItem('token');
          console.log('Verification - token stored:', storedToken);
          console.log('Storage successful:', storedToken === cleanToken);
          
          // Store user info
          const userInfo = {
            username: credentials.username || credentials.email?.split('@')[0],
            email: credentials.email || credentials.username
          };
          localStorage.setItem('user', JSON.stringify(userInfo));
          this.currentUserSubject.next(userInfo);
        }
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('Login error:', error);
        return throwError(() => error);
      })
    );
  }

  logout(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    this.currentUserSubject.next(null);
  }

  getToken(): string | null {
    console.log('=== GET TOKEN DEBUG ===');
    console.log('Platform is browser:', isPlatformBrowser(this.platformId));
    
    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem('token');
      console.log('Retrieved token from localStorage:', token);
      console.log('Token exists:', !!token);
      return token;
    } else {
      console.log('Not in browser platform, returning null');
      return null;
    }
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    const result = !!token;
    console.log('isLoggedIn() check - token exists:', result);
    return result;
  }

  getCurrentUser(): any {
    return this.currentUserSubject.value;
  }

  // Test connection
  testConnection(): Observable<string> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    return this.http.get(`${this.apiUrl}/test`, { headers, responseType: 'text' });
  }
}