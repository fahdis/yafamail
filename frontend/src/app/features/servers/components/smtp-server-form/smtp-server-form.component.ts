import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ServersService, CreateSmtpServerRequest } from '../../../../services/servers.service';
import { ToastService } from '../../../../shared/services/toast.service';

interface UpdateSmtpServerRequest {
  name?: string;
  provider_id?: number;
  provider_name?: string;
  host_name?: string;
  encryption_type?: string;
  smtp_port?: number;
  users_count?: number;
  expiration_date?: string;
  status?: string;
}

@Component({
  selector: 'app-smtp-server-form',
  templateUrl: './smtp-server-form.component.html',
  styles: []
})
export class SmtpServerFormComponent implements OnInit {
  serverForm: FormGroup;
  isEditMode = false;
  serverId?: number;
  loading = false;

  statusOptions = [
    { value: 'Activated', label: 'Activated' },
    { value: 'Inactivated', label: 'Inactivated' },
  ];

  encryptionOptions = [
    { value: 'TLS', label: 'TLS' },
    { value: 'SSL', label: 'SSL' },
    { value: 'None', label: 'None' },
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
      encryption_type: ['TLS'],
      smtp_port: [587],
      users_count: [0],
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

    this.serversService.getSmtpServer(this.serverId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.serverForm.patchValue({
            name: response.data.name,
            provider_id: response.data.provider_id,
            provider_name: response.data.provider_name,
            host_name: response.data.host_name,
            encryption_type: response.data.encryption_type,
            smtp_port: response.data.smtp_port,
            users_count: response.data.users_count,
            expiration_date: response.data.expiration_date,
            status: response.data.status,
          });
        }
      },
      error: (err) => {
        this.toast.error('Failed to load SMTP server');
        this.router.navigate(['/servers/smtp']);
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
      const updateData: UpdateSmtpServerRequest = formValue;
      this.serversService.updateSmtpServer(this.serverId, updateData).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('SMTP server updated successfully');
            this.router.navigate(['/servers/smtp']);
          } else {
            this.toast.error(response.message || 'Failed to update server');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to update SMTP server');
          this.loading = false;
        }
      });
    } else {
      const createData: CreateSmtpServerRequest = formValue;
      this.serversService.createSmtpServer(createData).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('SMTP server created successfully');
            this.router.navigate(['/servers/smtp']);
          } else {
            this.toast.error(response.message || 'Failed to create server');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to create SMTP server');
          this.loading = false;
        }
      });
    }
  }

  cancel(): void {
    this.router.navigate(['/servers/smtp']);
  }
}

