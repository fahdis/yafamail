import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DomainsService } from '../../../../services/domains.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { Registrar, DomainCategory, DomainBrand } from '../../models/domain.model';

@Component({
  selector: 'app-domain-form',
  templateUrl: './domain-form.component.html',
  styles: []
})
export class DomainFormComponent implements OnInit {
  domainForm: FormGroup;
  isEditMode = false;
  domainId?: number;
  loading = false;
  registrars: Registrar[] = [];
  categories: DomainCategory[] = [];
  brands: DomainBrand[] = [];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private domainsService: DomainsService,
    private toast: ToastService
  ) {
    this.domainForm = this.fb.group({
      name: ['', [Validators.required]],
      registrar_id: [''],
      category_id: [''],
      brand_id: [''],
      status: ['Active'],
      type: ['Primary'],
      ns1: [''],
      ns2: [''],
      ns3: [''],
      ns4: [''],
      auto_renew: [true],
      expiry_date: [''],
      notes: [''],
    });
  }

  ngOnInit(): void {
    this.loadFormOptions();
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.domainId = +id;
      this.loadDomain();
    }
  }

  loadFormOptions(): void {
    this.domainsService.getRegistrars().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.registrars = response.data;
        }
      }
    });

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
  }

  loadDomain(): void {
    if (!this.domainId) return;

    this.domainsService.getDomain(this.domainId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.domainForm.patchValue(response.data);
        }
      },
      error: (err) => {
        this.toast.error('Failed to load domain');
        this.router.navigate(['/domains']);
      }
    });
  }

  onSubmit(): void {
    if (this.domainForm.invalid) {
      this.domainForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formValue = this.domainForm.value;

    if (this.isEditMode && this.domainId) {
      this.domainsService.updateDomain(this.domainId, formValue).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Domain updated successfully');
            this.router.navigate(['/domains']);
          } else {
            this.toast.error(response.message || 'Failed to update domain');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to update domain');
          this.loading = false;
        }
      });
    } else {
      this.domainsService.createDomain(formValue).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Domain created successfully');
            this.router.navigate(['/domains']);
          } else {
            this.toast.error(response.message || 'Failed to create domain');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to create domain');
          this.loading = false;
        }
      });
    }
  }

  cancel(): void {
    this.router.navigate(['/domains']);
  }
}
