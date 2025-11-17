import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { OffersService, CreateOfferRequest } from '../../../../services/offers.service';
import { AffiliateNetworksService } from '../../../../services/affiliate-networks.service';
import { ToastService } from '../../../../shared/services/toast.service';

interface UpdateOfferRequest {
  name?: string;
  status?: string;
  affiliate_network_id?: number;
  production_id?: string;
  campaign_id?: string;
  countries?: string;
  type?: string;
  payout?: string;
  verticals_ids?: string;
  description?: string;
  rules?: string;
  expiration_date?: string;
  available_days?: string;
  auto_sup?: boolean;
  default_suppression_link?: string;
}

@Component({
  selector: 'app-offer-form',
  templateUrl: './offer-form.component.html',
  styles: []
})
export class OfferFormComponent implements OnInit {
  offerForm: FormGroup;
  isEditMode = false;
  offerId?: number;
  loading = false;
  networks: any[] = [];

  statusOptions = [
    { value: 'Activated', label: 'Activated' },
    { value: 'Inactivated', label: 'Inactivated' },
  ];

  get networkOptions() {
    return this.networks.map(n => ({ value: n.id, label: n.name }));
  }

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private offersService: OffersService,
    private networksService: AffiliateNetworksService,
    private toast: ToastService
  ) {
    this.offerForm = this.fb.group({
      name: ['', [Validators.required]],
      affiliate_network_id: ['', [Validators.required]],
      production_id: ['', [Validators.required]],
      campaign_id: ['', [Validators.required]],
      countries: ['', [Validators.required]],
      type: ['', [Validators.required]],
      payout: ['', [Validators.required]],
      description: [''],
      rules: [''],
      expiration_date: [''],
      available_days: [''],
      auto_sup: [false],
      default_suppression_link: [''],
      status: ['Inactivated'],
    });
  }

  ngOnInit(): void {
    this.loadNetworks();
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.offerId = +id;
      this.loadOffer();
    }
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

  loadOffer(): void {
    if (!this.offerId) return;

    this.offersService.getOffer(this.offerId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          const data = response.data;
          this.offerForm.patchValue({
            name: data.name,
            affiliate_network_id: data.affiliate_network_id,
            production_id: data.production_id,
            campaign_id: data.campaign_id,
            countries: data.countries,
            type: data.type,
            payout: data.payout,
            description: data.description,
            rules: data.rules,
            expiration_date: data.expiration_date,
            available_days: data.available_days,
            auto_sup: data.auto_sup,
            default_suppression_link: data.default_suppression_link,
            status: data.status,
          });
        }
      },
      error: (err) => {
        this.toast.error('Failed to load offer');
        this.router.navigate(['/offers']);
      }
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.offerForm.get(fieldName);
    if (field?.hasError('required') && field.touched) {
      return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1).replace('_', ' ')} is required`;
    }
    return '';
  }

  onSubmit(): void {
    if (this.offerForm.invalid) {
      this.offerForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formValue = this.offerForm.value;

    if (this.isEditMode && this.offerId) {
      const updateData: UpdateOfferRequest = formValue;
      this.offersService.updateOffer(this.offerId, updateData).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Offer updated successfully');
            this.router.navigate(['/offers']);
          } else {
            this.toast.error(response.message || 'Failed to update offer');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to update offer');
          this.loading = false;
        }
      });
    } else {
      const createData: CreateOfferRequest = formValue;
      this.offersService.createOffer(createData).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Offer created successfully');
            this.router.navigate(['/offers']);
          } else {
            this.toast.error(response.message || 'Failed to create offer');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to create offer');
          this.loading = false;
        }
      });
    }
  }

  cancel(): void {
    this.router.navigate(['/offers']);
  }
}

