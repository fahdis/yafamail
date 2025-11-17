import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AffiliateNetworksService, AffiliateNetwork } from '../../../../services/affiliate-networks.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { TableColumn, TableAction } from '../../../../shared/components/data-table/data-table.component';

@Component({
  selector: 'app-affiliate-networks-list',
  templateUrl: './affiliate-networks-list.component.html',
  styles: []
})
export class AffiliateNetworksListComponent implements OnInit {
  networks: AffiliateNetwork[] = [];
  loading = false;
  statusFilter = '';

  columns: TableColumn[] = [
    { key: 'id', label: 'ID', sortable: true, width: '80px' },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'network_id', label: 'Network ID', sortable: true },
    { key: 'api_type', label: 'API Type', sortable: true },
    { key: 'website', label: 'Website', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'created', label: 'Created', sortable: true },
  ];

  actions: TableAction[] = [
    {
      label: 'Edit',
      icon: '✏️',
      action: (row: AffiliateNetwork) => this.editNetwork(row.id),
      variant: 'primary',
    },
    {
      label: 'Delete',
      icon: '🗑️',
      action: (row: AffiliateNetwork) => this.deleteNetwork(row),
      variant: 'danger',
    },
  ];

  constructor(
    private networksService: AffiliateNetworksService,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.loadNetworks();
  }

  loadNetworks(): void {
    this.loading = true;
    this.networksService.getNetworks(1, 20, '', this.statusFilter).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.networks = response.data;
        }
        this.loading = false;
      },
      error: (err) => {
        this.toast.error('Failed to load affiliate networks');
        this.loading = false;
      }
    });
  }

  createNetwork(): void {
    this.router.navigate(['/affiliate-networks/new']);
  }

  editNetwork(id: number): void {
    this.router.navigate(['/affiliate-networks/edit', id]);
  }

  deleteNetwork(network: AffiliateNetwork): void {
    if (confirm(`Are you sure you want to delete ${network.name}?`)) {
      this.networksService.deleteNetwork(network.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Affiliate network deleted successfully');
            this.loadNetworks();
          } else {
            this.toast.error(response.message || 'Failed to delete network');
          }
        },
        error: (err) => {
          this.toast.error('Failed to delete affiliate network');
        }
      });
    }
  }
}

