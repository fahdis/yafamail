import { Component, Input, OnInit, OnDestroy } from '@angular/core';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastData {
  message: string;
  type: ToastType;
  duration?: number;
}

@Component({
  selector: 'app-toast',
  templateUrl: './toast.component.html',
  styles: []
})
export class ToastComponent implements OnInit, OnDestroy {
  @Input() message = '';
  @Input() type: ToastType = 'info';
  @Input() duration = 5000;
  
  isVisible = false;
  private timeoutId?: number;

  ngOnInit(): void {
    setTimeout(() => this.isVisible = true, 10);
    if (this.duration > 0) {
      this.timeoutId = window.setTimeout(() => this.dismiss(), this.duration);
    }
  }

  ngOnDestroy(): void {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
  }

  dismiss(): void {
    this.isVisible = false;
    setTimeout(() => {
      // Component will be removed by parent
    }, 300);
  }

  // Make dismiss callable from parent
  public dismissCallback?: () => void;

  get toastClasses(): string {
    const base = 'bg-white dark:bg-gray-800 border';
    const typeClasses = {
      success: 'border-success-200 dark:border-success-800',
      error: 'border-error-200 dark:border-error-800',
      warning: 'border-warning-200 dark:border-warning-800',
      info: 'border-primary-200 dark:border-primary-800',
    };
    return `${base} ${typeClasses[this.type]}`;
  }

  get iconClasses(): string {
    const base = 'flex-shrink-0';
    const typeClasses = {
      success: 'text-success-600 dark:text-success-400',
      error: 'text-error-600 dark:text-error-400',
      warning: 'text-warning-600 dark:text-warning-400',
      info: 'text-primary-600 dark:text-primary-400',
    };
    return `${base} ${typeClasses[this.type]}`;
  }

  get textClasses(): string {
    const base = 'text-gray-900 dark:text-gray-100';
    return base;
  }

  get iconTypeClass(): string {
    const typeClasses = {
      success: 'success-icon',
      error: 'error-icon',
      warning: 'warning-icon',
      info: 'info-icon',
    };
    return typeClasses[this.type];
  }
}

