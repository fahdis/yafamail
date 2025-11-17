import { Injectable, ViewContainerRef, ComponentRef, createComponent, EnvironmentInjector } from '@angular/core';
import { ToastComponent, ToastType } from '../components/toast/toast.component';

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private containerRef?: ViewContainerRef;
  private toasts: ComponentRef<ToastComponent>[] = [];

  constructor(private injector: EnvironmentInjector) {}

  setContainerRef(containerRef: ViewContainerRef): void {
    this.containerRef = containerRef;
  }

  show(message: string, type: ToastType = 'info', duration = 5000): void {
    if (!this.containerRef) {
      console.warn('Toast container not set. Call setContainerRef first.');
      return;
    }

    const componentRef = createComponent(ToastComponent, {
      environmentInjector: this.injector,
    });
    
    componentRef.instance.message = message;
    componentRef.instance.type = type;
    componentRef.instance.duration = duration;

    this.containerRef.insert(componentRef.hostView);
    this.toasts.push(componentRef);

    // Override dismiss to cleanup
    const originalDismiss = componentRef.instance.dismiss.bind(componentRef.instance);
    componentRef.instance.dismiss = () => {
      originalDismiss();
      setTimeout(() => {
        const index = this.toasts.indexOf(componentRef);
        if (index > -1) {
          this.toasts.splice(index, 1);
          componentRef.destroy();
        }
      }, 300); // Wait for animation
    };
  }

  success(message: string, duration = 5000): void {
    this.show(message, 'success', duration);
  }

  error(message: string, duration = 5000): void {
    this.show(message, 'error', duration);
  }

  warning(message: string, duration = 5000): void {
    this.show(message, 'warning', duration);
  }

  info(message: string, duration = 5000): void {
    this.show(message, 'info', duration);
  }
}

