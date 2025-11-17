import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SettingsService, ApplicationSettings, UpdateSettingsRequest, ServerOption, Templates } from '../../../../services/settings.service';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'app-settings-form',
  templateUrl: './settings-form.component.html',
  styles: []
})
export class SettingsFormComponent implements OnInit {
  settingsForm: FormGroup;
  loading = false;
  serverOptions: { value: number; label: string }[] = [];

  pmtaVersionOptions = [
    { value: 'v4', label: 'Power MTA V4' },
    { value: 'v45', label: 'Power MTA V4.5' },
    { value: 'v5', label: 'Power MTA V5' },
  ];

  tabBehaviorOptions = [
    { value: 'same', label: 'Open In Same Tab' },
    { value: 'new', label: 'Open In New Tab' },
  ];

  sidebarBehaviorOptions = [
    { value: 'closed', label: 'Closed' },
    { value: 'expended', label: 'Expended' },
  ];

  pmtaConfigTypeOptions = [
    { value: 'default', label: 'Default' },
    { value: 'custom', label: 'Custom' },
  ];

  suppressionTimerOptions = [
    { value: '1', label: '1 Day' },
    { value: '5', label: '5 Days' },
    { value: '7', label: '7 Days' },
    { value: '10', label: '10 Days' },
    { value: '15', label: '15 Days' },
    { value: '20', label: '20 Days' },
    { value: '30', label: '30 Days' },
  ];

  constructor(
    private fb: FormBuilder,
    private settingsService: SettingsService,
    private toast: ToastService
  ) {
    this.settingsForm = this.fb.group({
      name: ['', [Validators.required]],
      company: ['', [Validators.required]],
      pmta_version: ['v5'],
      upload_center_id: [null],
      webmail_server_id: [null],
      pmta_config_type: ['default'],
      pmta_http_port: ['8080', [Validators.required]],
      pmta_firewall_ips_domains: [''],
      new_tab_open: ['same'],
      optizmo_token: [''],
      bit_shortlinks_token: [''],
      sidebar_behaviour: ['expended'],
      gcloud_bucket_size: [''],
      gcloud_object_size: [''],
      ssl_email: [''],
      suppression_timer: ['7'],
      tracking_enc_key: ['', [Validators.required, Validators.minLength(64), Validators.maxLength(64)]],
      mta_header: [''],
      smtp_header: [''],
      gcloud_cert: [''],
    });
  }

  ngOnInit(): void {
    this.loadSettings();
    this.loadServers();
    this.loadTemplates();
  }

  loadSettings(): void {
    this.settingsService.getSettings().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.settingsForm.patchValue({
            name: response.data.name || '',
            company: response.data.company || '',
            pmta_version: response.data.pmta_version || 'v5',
            upload_center_id: response.data.upload_center_id || null,
            webmail_server_id: response.data.webmail_server_id || null,
            pmta_config_type: response.data.pmta_config_type || 'default',
            pmta_http_port: response.data.pmta_http_port || '8080',
            pmta_firewall_ips_domains: response.data.pmta_firewall_ips_domains || '',
            new_tab_open: response.data.new_tab_open || 'same',
            optizmo_token: response.data.optizmo_token || '',
            bit_shortlinks_token: response.data.bit_shortlinks_token || '',
            sidebar_behaviour: response.data.sidebar_behaviour || 'expended',
            gcloud_bucket_size: response.data.gcloud_bucket_size || '',
            gcloud_object_size: response.data.gcloud_object_size || '',
            ssl_email: response.data.ssl_email || '',
            suppression_timer: response.data.suppression_timer || '7',
            tracking_enc_key: response.data.tracking_enc_key || '',
          });
        }
      },
      error: (err) => {
        this.toast.error('Failed to load settings');
      }
    });
  }

  loadServers(): void {
    this.settingsService.getServers().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.serverOptions = response.data.map(server => ({
            value: server.id,
            label: `(${server.provider_name}) ${server.name}`
          }));
        }
      },
      error: (err) => {
        // Silently fail - servers are optional
      }
    });
  }

  loadTemplates(): void {
    this.settingsService.getTemplates().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.settingsForm.patchValue({
            mta_header: response.data.mta_header || '',
            smtp_header: response.data.smtp_header || '',
            gcloud_cert: response.data.gcloud_cert || '',
          });
        }
      },
      error: (err) => {
        // Silently fail - templates may not exist yet
      }
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.settingsForm.get(fieldName);
    if (field?.hasError('required') && field.touched) {
      return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1).replace(/_/g, ' ')} is required`;
    }
    if (field?.hasError('minlength') || field?.hasError('maxlength')) {
      return 'Tracking encryption key must be exactly 64 characters';
    }
    return '';
  }

  onSubmit(): void {
    if (this.settingsForm.invalid) {
      this.settingsForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formValue = this.settingsForm.value;

    const updateData: UpdateSettingsRequest = {
      name: formValue.name,
      company: formValue.company,
      pmta_version: formValue.pmta_version,
      upload_center_id: formValue.upload_center_id || null,
      webmail_server_id: formValue.webmail_server_id || null,
      pmta_config_type: formValue.pmta_config_type,
      pmta_http_port: formValue.pmta_http_port,
      pmta_firewall_ips_domains: formValue.pmta_firewall_ips_domains,
      new_tab_open: formValue.new_tab_open,
      optizmo_token: formValue.optizmo_token,
      bit_shortlinks_token: formValue.bit_shortlinks_token,
      sidebar_behaviour: formValue.sidebar_behaviour,
      gcloud_bucket_size: formValue.gcloud_bucket_size,
      gcloud_object_size: formValue.gcloud_object_size,
      ssl_email: formValue.ssl_email,
      suppression_timer: formValue.suppression_timer,
      tracking_enc_key: formValue.tracking_enc_key,
      mta_header: formValue.mta_header,
      smtp_header: formValue.smtp_header,
      gcloud_cert: formValue.gcloud_cert,
    };

    this.settingsService.updateSettings(updateData).subscribe({
      next: (response) => {
        if (response.success) {
          this.toast.success('Settings updated successfully');
        } else {
          this.toast.error(response.message || 'Failed to update settings');
        }
        this.loading = false;
      },
      error: (err) => {
        this.toast.error('Failed to update settings');
        this.loading = false;
      }
    });
  }
}

