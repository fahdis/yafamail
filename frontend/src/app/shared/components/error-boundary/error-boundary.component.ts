import { Component } from '@angular/core';

/**
 * Error Boundary Component
 * Displays a user-friendly error message when something goes wrong
 */
@Component({
  selector: 'app-error-boundary',
  templateUrl: './error-boundary.component.html',
  styles: []
})
export class ErrorBoundaryComponent {
  title = 'Something went wrong';
  message = 'We encountered an unexpected error. Please try reloading the page or contact support if the problem persists.';
  error: string | null = null;
  errorDetails: string = '';
  showDetails = false;

  constructor() {
    // Get error from sessionStorage if available
    const storedError = sessionStorage.getItem('app_error');
    if (storedError) {
      try {
        const errorData = JSON.parse(storedError);
        this.error = errorData.message || 'Unknown error';
        this.errorDetails = errorData.stack || errorData.details || '';
        sessionStorage.removeItem('app_error');
      } catch (e) {
        this.error = storedError;
      }
    }
  }

  reload(): void {
    window.location.reload();
  }

  goHome(): void {
    window.location.href = '/dashboard';
  }

  toggleDetails(): void {
    this.showDetails = !this.showDetails;
  }
}

/**
 * Error Fallback Component
 * Used in routes to catch errors
 */
@Component({
  selector: 'app-error-fallback',
  templateUrl: './error-fallback.component.html',
  styles: []
})
export class ErrorFallbackComponent {
  constructor() {
    // This component is used as a route fallback for errors
  }
}

