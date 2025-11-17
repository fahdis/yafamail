import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(private router: Router) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        // Handle different types of errors
        if (error.status === 401) {
          // Unauthorized - redirect to login
          localStorage.removeItem('token');
          sessionStorage.removeItem('auth_token');
          this.router.navigate(['/auth/login']);
        } else if (error.status === 403) {
          // Forbidden
          console.error('Access forbidden:', error);
        } else if (error.status >= 500) {
          // Server errors - store for error boundary
          this.storeError(error);
        } else if (error.status === 0) {
          // Network error
          console.error('Network error:', error);
          this.storeError({
            message: 'Network error. Please check your internet connection.',
            details: error.message
          });
        }
        
        return throwError(() => error);
      })
    );
  }

  private storeError(error: any): void {
    try {
      const errorData = {
        message: error.message || error.error?.message || 'An unexpected error occurred',
        stack: error.stack || '',
        details: JSON.stringify(error, null, 2),
        status: error.status || 0,
        url: error.url || ''
      };
      sessionStorage.setItem('app_error', JSON.stringify(errorData));
    } catch (e) {
      // If we can't store the error, just log it
      console.error('Failed to store error:', e);
    }
  }
}

