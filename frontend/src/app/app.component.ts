import { Component, ViewChild, ViewContainerRef, AfterViewInit } from '@angular/core';
import { ToastService } from './shared/services/toast.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styles: []
})
export class AppComponent implements AfterViewInit {
  @ViewChild('toastContainer', { read: ViewContainerRef }) toastContainer!: ViewContainerRef;
  
  title = 'yafamail';

  constructor(private toastService: ToastService) {}

  ngAfterViewInit(): void {
    // Set toast container reference
    if (this.toastContainer) {
      this.toastService.setContainerRef(this.toastContainer);
    }
  }
}
