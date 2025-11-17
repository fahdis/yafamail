import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ServersService, CreateMtaServerRequest } from '../../../../services/servers.service';
import { ToastService } from '../../../../shared/services/toast.service';

interface UpdateMtaServerRequest {
  name?: string;
  host?: string;
  port?: number;
  username?: string;
  password?: string;
  provider_id?: number;
  provider_name?: string;
  status?: string;
}

@Component({
  selector: 'app-mta-server-form',
  templateUrl: './mta-server-form.component.html',
  styles: []
})
export class MtaServerFormComponent implements OnInit {
  serverForm: FormGroup;
  isEditMode = false;
  serverId?: number;
  loading = false;

  statusOptions = [
    { value: 'Activated', label: 'Activated' },
    { value: 'Inactivated', label: 'Inactivated' },
  ];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private serversService: ServersService,
    private toast: ToastService
  ) {
    this.serverForm = this.fb.group({
      name: ['', [Validators.required]],
      host: ['', [Validators.required]],
      port: [22, [Validators.required, Validators.min(1), Validators.max(65535)]],
      username: ['', [Validators.required]],
      password: ['', this.isEditMode ? [] : [Validators.required]],
      provider_name: [''],
      status: ['Inactivated'],
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.serverId = +id;
      this.loadServer();
      this.serverForm.get('password')?.clearValidators();
      this.serverForm.get('password')?.updateValueAndValidity();
    }
  }

  loadServer(): void {
    if (!this.serverId) return;

    this.serversService.getMtaServer(this.serverId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.serverForm.patchValue({
            name: response.data.name,
            host: response.data.host,
            port: response.data.port,
            username: response.data.username,
            provider_name: response.data.provider_name,
            status: response.data.status,
          });
        }
      },
      error: (err) => {
        this.toast.error('Failed to load server');
        this.router.navigate(['/servers/mta']);
      }
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.serverForm.get(fieldName);
    if (field?.hasError('required') && field.touched) {
      return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1).replace('_', ' ')} is required`;
    }
    if (field?.hasError('min') && field.touched) {
      return `Port must be at least ${field.errors?.['min'].min}`;
    }
    if (field?.hasError('max') && field.touched) {
      return `Port must be at most ${field.errors?.['max'].max}`;
    }
    return '';
  }

  onSubmit(): void {
    if (this.serverForm.invalid) {
      this.serverForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formValue = this.serverForm.value;

    if (this.isEditMode && this.serverId) {
      const updateData: UpdateMtaServerRequest = {
        name: formValue.name,
        host: formValue.host,
        port: formValue.port,
        username: formValue.username,
        provider_name: formValue.provider_name,
        status: formValue.status,
      };
      if (formValue.password) {
        updateData.password = formValue.password;
      }

      this.serversService.updateMtaServer(this.serverId, updateData).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('MTA server updated successfully');
            this.router.navigate(['/servers/mta']);
          } else {
            this.toast.error(response.message || 'Failed to update server');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to update MTA server');
          this.loading = false;
        }
      });
    } else {
      const createData: CreateMtaServerRequest = {
        name: formValue.name,
        host: formValue.host,
        port: formValue.port,
        username: formValue.username,
        password: formValue.password,
        provider_name: formValue.provider_name,
        status: formValue.status,
      };

      this.serversService.createMtaServer(createData).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('MTA server created successfully');
            this.router.navigate(['/servers/mta']);
          } else {
            this.toast.error(response.message || 'Failed to create server');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to create MTA server');
          this.loading = false;
        }
      });
    }
  }

  cancel(): void {
    this.router.navigate(['/servers/mta']);
  }
}

