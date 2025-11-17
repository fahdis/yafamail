import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DomainsService } from '../../../../services/domains.service';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'app-registrar-form',
  templateUrl: './registrar-form.component.html',
  styles: []
})
export class RegistrarFormComponent implements OnInit {
  registrarForm: FormGroup;
  isEditMode = false;
  registrarId?: number;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private domainsService: DomainsService,
    private toast: ToastService
  ) {
    this.registrarForm = this.fb.group({
      name: ['', Validators.required],
      website: [''],
      api_endpoint: [''],
      api_key: [''],
      username: [''],
      status: ['Active']
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.registrarId = +id;
      this.loadRegistrar();
    }
  }

  loadRegistrar(): void {
    if (!this.registrarId) return;

    this.domainsService.getRegistrar(this.registrarId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.registrarForm.patchValue(response.data);
        }
      },
      error: (err) => {
        this.toast.error('Failed to load registrar');
        this.router.navigate(['/domains/registrars']);
      }
    });
  }

  onSubmit(): void {
    if (this.registrarForm.invalid) {
      this.registrarForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formValue = this.registrarForm.value;

    if (this.isEditMode && this.registrarId) {
      this.domainsService.updateRegistrar(this.registrarId, formValue).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Registrar updated successfully');
            this.router.navigate(['/domains/registrars']);
          } else {
            this.toast.error(response.message || 'Failed to update registrar');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to update registrar');
          this.loading = false;
        }
      });
    } else {
      this.domainsService.createRegistrar(formValue).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Registrar created successfully');
            this.router.navigate(['/domains/registrars']);
          } else {
            this.toast.error(response.message || 'Failed to create registrar');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to create registrar');
          this.loading = false;
        }
      });
    }
  }

  cancel(): void {
    this.router.navigate(['/domains/registrars']);
  }
}
