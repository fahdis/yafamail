import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DomainsService } from '../../../../services/domains.service';
import { Registrar } from '../../models/domain.model';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'app-registrars-list',
  templateUrl: './registrars-list.component.html',
  styles: []
})
export class RegistrarsListComponent implements OnInit {
  registrars: Registrar[] = [];
  loading = false;

  constructor(
    private domainsService: DomainsService,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.loadRegistrars();
  }

  loadRegistrars(): void {
    this.loading = true;
    this.domainsService.getRegistrars().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.registrars = response.data;
        }
        this.loading = false;
      },
      error: (err) => {
        this.toast.error('Failed to load registrars');
        this.loading = false;
      }
    });
  }

  createRegistrar(): void {
    this.router.navigate(['/domains/registrars/new']);
  }

  editRegistrar(id: number): void {
    this.router.navigate(['/domains/registrars/edit', id]);
  }

  deleteRegistrar(registrar: Registrar): void {
    if (confirm(`Delete registrar "${registrar.name}"? This will affect ${registrar.domain_count || 0} domains.`)) {
      this.loading = true;
      this.domainsService.deleteRegistrar(registrar.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Registrar deleted successfully');
            this.loadRegistrars();
          } else {
            this.toast.error(response.message || 'Failed to delete registrar');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to delete registrar');
          this.loading = false;
        }
      });
    }
  }

  getStatusBadgeClass(status: string): string {
    return status === 'Active'
      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
      : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400';
  }
}
