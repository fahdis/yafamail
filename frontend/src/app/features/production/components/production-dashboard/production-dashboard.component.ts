import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ProductionService, ProductionStatistics } from '../../../../services/production.service';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'app-production-dashboard',
  templateUrl: './production-dashboard.component.html',
  styles: []
})
export class ProductionDashboardComponent implements OnInit {
  statistics: ProductionStatistics | null = null;
  loading = true;
  error = '';
  private lastUpdatedAt: Date | null = null;

  constructor(
    private productionService: ProductionService,
    private toast: ToastService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadStatistics();
  }

  loadStatistics(): void {
    this.loading = true;
    this.error = '';

    const dateFrom = new Date();
    dateFrom.setDate(1); // First day of current month
    const dateTo = new Date();

    this.productionService.getStatistics(
      dateFrom.toISOString().split('T')[0],
      dateTo.toISOString().split('T')[0]
    ).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.statistics = response.data;
          this.lastUpdatedAt = new Date();
        } else {
          this.error = response.message || 'Failed to load statistics';
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.message || 'Failed to load production statistics';
        this.loading = false;
      }
    });
  }

  viewMtaProcesses(): void {
    this.router.navigate(['/production/mta']);
  }

  viewSmtpProcesses(): void {
    this.router.navigate(['/production/smtp']);
  }

  getLastUpdatedTime(): string {
    if (!this.lastUpdatedAt) {
      return 'Just now';
    }
    return this.lastUpdatedAt.toLocaleTimeString();
  }
}

