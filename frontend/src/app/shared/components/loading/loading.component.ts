import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loading',
  templateUrl: './loading.component.html',
  styles: []
})
export class LoadingComponent {
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() text = 'Loading...';
  @Input() showText = false;
  @Input() fullScreen = false;

  get containerClasses(): string {
    if (this.fullScreen) {
      return 'fixed inset-0 bg-white dark:bg-gray-900 bg-opacity-75 dark:bg-opacity-75 z-50';
    }
    return 'py-8';
  }

  get spinnerClasses(): string {
    const sizes = {
      sm: 'h-4 w-4 border-primary-600',
      md: 'h-8 w-8 border-primary-600',
      lg: 'h-12 w-12 border-primary-600',
    };
    return sizes[this.size];
  }
}

