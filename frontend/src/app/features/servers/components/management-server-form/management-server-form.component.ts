import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ServersService, CreateManagementServerRequest } from '../../../../services/servers.service';
import { ToastService } from '../../../../shared/services/toast.service';

interface UpdateManagementServerRequest {
  name?: string;
  provider_id?: number;
  provider_name?: string;
  main_ip?: string;
  ssh_username?: string;
  host_name?: string;
  ssh_login_type?: string;
  ssh_password?: string;
  ssh_pem_content?: string;
  ssh_passphrase?: string;
  ssh_port?: number;
  expiration_date?: string;
  status?: string;
}

@Component({
  selector: 'app-management-server-form',
  templateUrl: './management-server-form.component.html',
  styles: []
})
export class ManagementServerFormComponent implements OnInit {
  serverForm: FormGroup;
  isEditMode = false;
  serverId?: number;
  loading = false;

  statusOptions = [
    { value: 'Activated', label: 'Activated' },
    { value: 'Inactivated', label: 'Inactivated' },
  ];

  sshLoginOptions = [
    { value: 'password', label: 'Password' },
    { value: 'pem', label: 'PEM Key' },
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
      provider_id: ['', [Validators.required]],
      provider_name: ['', [Validators.required]],
      host_name: [''],
      main_ip: ['', [Validators.required]],
      ssh_login_type: ['password'],
      ssh_username: ['', [Validators.required]],
      ssh_password: [''],
      ssh_pem_content: [''],
      ssh_passphrase: [''],
      ssh_port: [22],
      expiration_date: [''],
      status: ['Inactivated'],
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.serverId = +id;
      this.loadServer();
    }
  }

  loadServer(): void {
    if (!this.serverId) return;

    this.serversService.getManagementServer(this.serverId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.serverForm.patchValue({
            name: response.data.name,
            provider_id: response.data.provider_id,
            provider_name: response.data.provider_name,
            host_name: response.data.host_name,
            main_ip: response.data.main_ip,
            ssh_login_type: response.data.ssh_login_type,
            ssh_username: response.data.ssh_username,
            ssh_port: response.data.ssh_port,
            expiration_date: response.data.expiration_date,
            status: response.data.status,
            // Note: Password and PEM are not returned for security
          });
        }
      },
      error: (err) => {
        this.toast.error('Failed to load management server');
        this.router.navigate(['/servers/management']);
      }
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.serverForm.get(fieldName);
    if (field?.hasError('required') && field.touched) {
      return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1).replace('_', ' ')} is required`;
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
      const updateData: UpdateManagementServerRequest = formValue;
      // Remove password if not changed
      if (!updateData.ssh_password) {
        delete updateData.ssh_password;
      }
      if (!updateData.ssh_pem_content) {
        delete updateData.ssh_pem_content;
      }
      this.serversService.updateManagementServer(this.serverId, updateData).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Management server updated successfully');
            this.router.navigate(['/servers/management']);
          } else {
            this.toast.error(response.message || 'Failed to update server');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to update management server');
          this.loading = false;
        }
      });
    } else {
      const createData: CreateManagementServerRequest = formValue;
      this.serversService.createManagementServer(createData).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Management server created successfully');
            this.router.navigate(['/servers/management']);
          } else {
            this.toast.error(response.message || 'Failed to create server');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to create management server');
          this.loading = false;
        }
      });
    }
  }

  cancel(): void {
    this.router.navigate(['/servers/management']);
  }
}

