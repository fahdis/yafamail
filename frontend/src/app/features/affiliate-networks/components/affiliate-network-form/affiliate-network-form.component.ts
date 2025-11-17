import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AffiliateNetworksService, CreateAffiliateNetworkRequest } from '../../../../services/affiliate-networks.service';
import { ToastService } from '../../../../shared/services/toast.service';

interface UpdateAffiliateNetworkRequest {
  name?: string;
  status?: string;
  affiliate_id?: number;
  network_id?: string;
  api_type?: string;
  api_key?: string;
  api_secret?: string;
  website?: string;
}

@Component({
  selector: 'app-affiliate-network-form',
  templateUrl: './affiliate-network-form.component.html',
  styles: []
})
export class AffiliateNetworkFormComponent implements OnInit {
  networkForm: FormGroup;
  isEditMode = false;
  networkId?: number;
  loading = false;

  statusOptions = [
    { value: 'Activated', label: 'Activated' },
    { value: 'Inactivated', label: 'Inactivated' },
  ];

  apiTypeOptions = [
    { value: 'HasOffers', label: 'HasOffers' },
    { value: 'Cake', label: 'Cake' },
    { value: 'Everflow', label: 'Everflow' },
    { value: 'Custom', label: 'Custom' },
  ];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private networksService: AffiliateNetworksService,
    private toast: ToastService
  ) {
    this.networkForm = this.fb.group({
      name: ['', [Validators.required]],
      network_id: [''],
      api_type: [''],
      website: [''],
      api_key: [''],
      api_secret: [''],
      status: ['Inactivated'],
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.networkId = +id;
      this.loadNetwork();
    }
  }

  loadNetwork(): void {
    if (!this.networkId) return;

    this.networksService.getNetwork(this.networkId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.networkForm.patchValue({
            name: response.data.name,
            network_id: response.data.network_id,
            api_type: response.data.api_type,
            website: response.data.website,
            status: response.data.status,
            // Note: API key/secret are not returned for security
          });
        }
      },
      error: (err) => {
        this.toast.error('Failed to load affiliate network');
        this.router.navigate(['/affiliate-networks']);
      }
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.networkForm.get(fieldName);
    if (field?.hasError('required') && field.touched) {
      return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1).replace('_', ' ')} is required`;
    }
    return '';
  }

  onSubmit(): void {
    if (this.networkForm.invalid) {
      this.networkForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formValue = this.networkForm.value;

    if (this.isEditMode && this.networkId) {
      const updateData: UpdateAffiliateNetworkRequest = {
        name: formValue.name,
        network_id: formValue.network_id,
        api_type: formValue.api_type,
        website: formValue.website,
        status: formValue.status,
      };
      if (formValue.api_key) {
        updateData.api_key = formValue.api_key;
      }
      if (formValue.api_secret) {
        updateData.api_secret = formValue.api_secret;
      }

      this.networksService.updateNetwork(this.networkId, updateData).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Affiliate network updated successfully');
            this.router.navigate(['/affiliate-networks']);
          } else {
            this.toast.error(response.message || 'Failed to update network');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to update affiliate network');
          this.loading = false;
        }
      });
    } else {
      const createData: CreateAffiliateNetworkRequest = {
        name: formValue.name,
        network_id: formValue.network_id,
        api_type: formValue.api_type,
        website: formValue.website,
        api_key: formValue.api_key,
        api_secret: formValue.api_secret,
        status: formValue.status,
      };

      this.networksService.createNetwork(createData).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Affiliate network created successfully');
            this.router.navigate(['/affiliate-networks']);
          } else {
            this.toast.error(response.message || 'Failed to create network');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to create affiliate network');
          this.loading = false;
        }
      });
    }
  }

  cancel(): void {
    this.router.navigate(['/affiliate-networks']);
  }
}

