import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { OffersService, Offer } from '../../../../services/offers.service';
import { AffiliateNetworksService } from '../../../../services/affiliate-networks.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { TableColumn, TableAction } from '../../../../shared/components/data-table/data-table.component';

@Component({
  selector: 'app-offers-list',
  templateUrl: './offers-list.component.html',
  styles: []
})
export class OffersListComponent implements OnInit {
  offers: Offer[] = [];
  networks: any[] = [];
  loading = false;
  statusFilter = '';
  networkFilter = '';

  columns: TableColumn[] = [
    { key: 'id', label: 'ID', sortable: true, width: '80px' },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'affiliate_network_name', label: 'Network', sortable: true },
    { key: 'campaign_id', label: 'Campaign ID', sortable: true },
    { key: 'production_id', label: 'Production ID', sortable: true },
    { key: 'type', label: 'Type', sortable: true },
    { key: 'payout', label: 'Payout', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'expiration_date', label: 'Expires', sortable: true },
  ];

  actions: TableAction[] = [
    {
      label: 'Edit',
      icon: '✏️',
      action: (row: Offer) => this.editOffer(row.id),
      variant: 'primary',
    },
    {
      label: 'Delete',
      icon: '🗑️',
      action: (row: Offer) => this.deleteOffer(row),
      variant: 'danger',
    },
  ];

  constructor(
    private offersService: OffersService,
    private networksService: AffiliateNetworksService,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.loadNetworks();
    this.loadOffers();
  }

  loadNetworks(): void {
    this.networksService.getNetworks(1, 100).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.networks = response.data;
        }
      }
    });
  }

  loadOffers(): void {
    this.loading = true;
    this.offersService.getOffers(1, 20, '', this.statusFilter, this.networkFilter).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.offers = response.data;
        }
        this.loading = false;
      },
      error: (err) => {
        this.toast.error('Failed to load offers');
        this.loading = false;
      }
    });
  }

  createOffer(): void {
    this.router.navigate(['/offers/new']);
  }

  editOffer(id: number): void {
    this.router.navigate(['/offers/edit', id]);
  }

  deleteOffer(offer: Offer): void {
    if (confirm(`Are you sure you want to delete "${offer.name}"?`)) {
      this.offersService.deleteOffer(offer.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Offer deleted successfully');
            this.loadOffers();
          } else {
            this.toast.error(response.message || 'Failed to delete offer');
          }
        },
        error: (err) => {
          this.toast.error('Failed to delete offer');
        }
      });
    }
  }
}

