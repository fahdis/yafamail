import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DomainsService } from '../../../../services/domains.service';
import { Domain, DomainCategory, DomainBrand, Registrar, DomainFilterParams } from '../../models/domain.model';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'app-domains-list',
  templateUrl: './domains-list.component.html',
  styles: []
})
export class DomainsListComponent implements OnInit {
  domains: Domain[] = [];
  categories: DomainCategory[] = [];
  brands: DomainBrand[] = [];
  registrars: Registrar[] = [];
  loading = false;
  selectedDomainIds: number[] = [];
  showBulkActions = false;
  showFilters = false;

  filters: DomainFilterParams = {
    status: undefined,
    type: undefined,
    registrar_id: undefined,
    category_id: undefined,
    brand_id: undefined,
    search: '',
  };

  constructor(
    private domainsService: DomainsService,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.loadDomains();
    this.loadFilterOptions();
  }

  loadDomains(): void {
    this.loading = true;
    this.domainsService.getDomains(this.filters).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.domains = response.data;
        }
        this.loading = false;
      },
      error: (err) => {
        this.toast.error('Failed to load domains');
        this.loading = false;
      }
    });
  }

  loadFilterOptions(): void {
    this.domainsService.getCategories().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.categories = response.data;
        }
      }
    });

    this.domainsService.getBrands().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.brands = response.data;
        }
      }
    });

    this.domainsService.getRegistrars().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.registrars = response.data.filter(r => r.status === 'Active');
        }
      }
    });
  }

  createDomain(): void {
    this.router.navigate(['/domains/new']);
  }

  editDomain(id: number): void {
    this.router.navigate(['/domains/edit', id]);
  }

  manageDNS(id: number): void {
    this.router.navigate(['/domains', id, 'dns']);
  }

  deleteDomain(domain: Domain): void {
    if (confirm(`Are you sure you want to delete domain ${domain.name}?`)) {
      this.domainsService.deleteDomain(domain.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Domain deleted successfully');
            this.loadDomains();
          } else {
            this.toast.error(response.message || 'Failed to delete domain');
          }
        },
        error: (err) => {
          this.toast.error('Failed to delete domain');
        }
      });
    }
  }

  // Bulk selection
  toggleDomainSelection(domainId: number, event: Event): void {
    const checkbox = event.target as HTMLInputElement;
    if (checkbox.checked) {
      if (!this.selectedDomainIds.includes(domainId)) {
        this.selectedDomainIds.push(domainId);
      }
    } else {
      this.selectedDomainIds = this.selectedDomainIds.filter(id => id !== domainId);
    }
    this.updateBulkActionsVisibility();
  }

  toggleSelectAll(event: Event): void {
    const checkbox = event.target as HTMLInputElement;
    if (checkbox.checked) {
      this.selectedDomainIds = this.domains.map(domain => domain.id);
    } else {
      this.selectedDomainIds = [];
    }
    this.updateBulkActionsVisibility();
  }

  isSelected(domainId: number): boolean {
    return this.selectedDomainIds.includes(domainId);
  }

  isAllSelected(): boolean {
    return this.domains.length > 0 && this.selectedDomainIds.length === this.domains.length;
  }

  updateBulkActionsVisibility(): void {
    this.showBulkActions = this.selectedDomainIds.length > 0;
  }

  bulkDelete(): void {
    if (this.selectedDomainIds.length === 0) return;

    if (confirm(`Delete ${this.selectedDomainIds.length} selected domain(s)? This action cannot be undone.`)) {
      this.loading = true;
      this.domainsService.bulkDeleteDomains(this.selectedDomainIds).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success(`${response.data?.affected_count || this.selectedDomainIds.length} domain(s) deleted successfully`);
            this.selectedDomainIds = [];
            this.updateBulkActionsVisibility();
            this.loadDomains();
          } else {
            this.toast.error(response.message || 'Failed to delete domains');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to delete domains');
          this.loading = false;
        }
      });
    }
  }

  // Filters
  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  applyFilters(): void {
    this.loadDomains();
  }

  clearFilters(): void {
    this.filters = {
      status: undefined,
      type: undefined,
      registrar_id: undefined,
      category_id: undefined,
      brand_id: undefined,
      search: '',
    };
    this.loadDomains();
  }

  // Export
  exportDomains(): void {
    this.loading = true;
    this.domainsService.exportDomains(this.filters).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `domains-export-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        window.URL.revokeObjectURL(url);
        this.toast.success('Domains exported successfully');
        this.loading = false;
      },
      error: (err) => {
        this.toast.error('Failed to export domains');
        this.loading = false;
      }
    });
  }

  // Navigation
  manageCategoriesBrands(): void {
    this.router.navigate(['/domains/categories-brands']);
  }

  manageRegistrars(): void {
    this.router.navigate(['/domains/registrars']);
  }

  // Helper methods
  getStatusBadgeClass(status: string): string {
    const classes: Record<string, string> = {
      'Active': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      'Inactive': 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400',
      'Pending': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      'Suspended': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    };
    return classes[status] || 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400';
  }

  getTypeBadgeClass(type: string): string {
    const classes: Record<string, string> = {
      'Primary': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      'Subdomain': 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
      'Addon': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400',
    };
    return classes[type] || 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400';
  }

  isExpiringSoon(expiryDate?: string): boolean {
    if (!expiryDate) return false;
    const expiry = new Date(expiryDate);
    const now = new Date();
    const daysUntilExpiry = Math.floor((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry > 0 && daysUntilExpiry <= 30;
  }

  isExpired(expiryDate?: string): boolean {
    if (!expiryDate) return false;
    const expiry = new Date(expiryDate);
    const now = new Date();
    return expiry < now;
  }
}
