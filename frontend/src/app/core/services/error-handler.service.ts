import { Injectable, ErrorHandler, Injector } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Global Error Handler Service
 * Catches unhandled errors and routes to error page
 */
@Injectable()
export class GlobalErrorHandlerService implements ErrorHandler {
  constructor(private injector: Injector) {}

  handleError(error: any): void {
    console.error('Global error handler:', error);
    
    // Store error for error boundary
    try {
      const errorData = {
        message: error.message || 'An unexpected error occurred',
        stack: error.stack || '',
        details: JSON.stringify(error, null, 2),
        name: error.name || 'Error'
      };
      sessionStorage.setItem('app_error', JSON.stringify(errorData));
      
      // Navigate to error page
      const router = this.injector.get(Router);
      router.navigate(['/error']).catch(() => {
        // If navigation fails, reload page
        window.location.href = '/error';
      });
    } catch (e) {
      console.error('Failed to handle error:', e);
      // Last resort: reload page
      window.location.reload();
    }
  }
}

