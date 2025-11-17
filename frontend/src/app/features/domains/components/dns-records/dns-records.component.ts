import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DomainsService } from '../../../../services/domains.service';
import { Domain, DNSRecord, DNS_RECORD_TYPES } from '../../models/domain.model';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'app-dns-records',
  templateUrl: './dns-records.component.html',
  styles: []
})
export class DNSRecordsComponent implements OnInit {
  domainId!: number;
  domain?: Domain;
  records: DNSRecord[] = [];
  loading = false;
  showAddForm = false;
  showBatchForm = false;
  editingRecord?: DNSRecord;

  recordForm: FormGroup;
  batchRecordsText = '';
  dnsRecordTypes = DNS_RECORD_TYPES;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private domainsService: DomainsService,
    private toast: ToastService
  ) {
    this.recordForm = this.fb.group({
      type: ['A', Validators.required],
      name: ['', Validators.required],
      value: ['', Validators.required],
      ttl: [3600, [Validators.required, Validators.min(60)]],
      priority: [10],
      status: ['Active']
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.domainId = +id;
      this.loadDomain();
      this.loadDNSRecords();
    }
  }

  loadDomain(): void {
    this.domainsService.getDomain(this.domainId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.domain = response.data;
        }
      },
      error: (err) => {
        this.toast.error('Failed to load domain');
        this.router.navigate(['/domains']);
      }
    });
  }

  loadDNSRecords(): void {
    this.loading = true;
    this.domainsService.getDNSRecords(this.domainId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.records = response.data;
        }
        this.loading = false;
      },
      error: (err) => {
        this.toast.error('Failed to load DNS records');
        this.loading = false;
      }
    });
  }

  onRecordTypeChange(): void {
    const type = this.recordForm.get('type')?.value;
    const priorityControl = this.recordForm.get('priority');

    // MX and SRV records require priority
    if (type === 'MX' || type === 'SRV') {
      priorityControl?.setValidators([Validators.required, Validators.min(0)]);
    } else {
      priorityControl?.clearValidators();
    }
    priorityControl?.updateValueAndValidity();
  }

  toggleAddForm(): void {
    this.showAddForm = !this.showAddForm;
    this.showBatchForm = false;
    this.editingRecord = undefined;
    this.recordForm.reset({
      type: 'A',
      ttl: 3600,
      priority: 10,
      status: 'Active'
    });
  }

  toggleBatchForm(): void {
    this.showBatchForm = !this.showBatchForm;
    this.showAddForm = false;
    this.editingRecord = undefined;
    this.batchRecordsText = '';
  }

  editRecord(record: DNSRecord): void {
    this.editingRecord = record;
    this.showAddForm = true;
    this.showBatchForm = false;
    this.recordForm.patchValue({
      type: record.type,
      name: record.name,
      value: record.value,
      ttl: record.ttl,
      priority: record.priority || 10,
      status: record.status
    });
  }

  onSubmit(): void {
    if (this.recordForm.invalid) {
      this.recordForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formValue = this.recordForm.value;

    if (this.editingRecord) {
      // Update existing record
      this.domainsService.updateDNSRecord(this.editingRecord.id, formValue).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('DNS record updated successfully');
            this.loadDNSRecords();
            this.toggleAddForm();
          } else {
            this.toast.error(response.message || 'Failed to update DNS record');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to update DNS record');
          this.loading = false;
        }
      });
    } else {
      // Create new record
      const recordData = {
        domain_id: this.domainId,
        ...formValue
      };

      this.domainsService.createDNSRecord(recordData).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('DNS record created successfully');
            this.loadDNSRecords();
            this.toggleAddForm();
          } else {
            this.toast.error(response.message || 'Failed to create DNS record');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to create DNS record');
          this.loading = false;
        }
      });
    }
  }

  onBatchSubmit(): void {
    if (!this.batchRecordsText.trim()) {
      this.toast.error('Please enter DNS records');
      return;
    }

    // Parse batch records (format: type name value ttl priority)
    const lines = this.batchRecordsText.trim().split('\n');
    const records = [];

    for (const line of lines) {
      if (!line.trim()) continue;

      const parts = line.trim().split(/\s+/);
      if (parts.length < 3) {
        this.toast.error(`Invalid record format: ${line}`);
        return;
      }

      const [type, name, value, ttl = '3600', priority = '10'] = parts;

      if (!DNS_RECORD_TYPES.includes(type as any)) {
        this.toast.error(`Invalid record type: ${type}`);
        return;
      }

      records.push({
        type,
        name,
        value,
        ttl: parseInt(ttl),
        priority: parseInt(priority)
      });
    }

    this.loading = true;
    this.domainsService.batchCreateDNSRecords({
      domain_id: this.domainId,
      records
    }).subscribe({
      next: (response) => {
        if (response.success) {
          this.toast.success(`${response.data?.created_count || records.length} DNS records created successfully`);
          this.loadDNSRecords();
          this.toggleBatchForm();
        } else {
          this.toast.error(response.message || 'Failed to create DNS records');
        }
        this.loading = false;
      },
      error: (err) => {
        this.toast.error('Failed to create DNS records');
        this.loading = false;
      }
    });
  }

  deleteRecord(record: DNSRecord): void {
    if (confirm(`Delete DNS record ${record.name} (${record.type})?`)) {
      this.loading = true;
      this.domainsService.deleteDNSRecord(record.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('DNS record deleted successfully');
            this.loadDNSRecords();
          } else {
            this.toast.error(response.message || 'Failed to delete DNS record');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to delete DNS record');
          this.loading = false;
        }
      });
    }
  }

  syncDNSRecords(): void {
    if (confirm('Sync DNS records from registrar? This may overwrite existing records.')) {
      this.loading = true;
      this.domainsService.syncDNSRecords(this.domainId).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success(`${response.data?.synced_count || 0} DNS records synced successfully`);
            this.loadDNSRecords();
          } else {
            this.toast.error(response.message || 'Failed to sync DNS records');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to sync DNS records');
          this.loading = false;
        }
      });
    }
  }

  backToDomains(): void {
    this.router.navigate(['/domains']);
  }

  getRecordTypeBadgeClass(type: string): string {
    const classes: Record<string, string> = {
      'A': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      'AAAA': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400',
      'CNAME': 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
      'MX': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      'TXT': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      'NS': 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400',
      'SPF': 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400',
      'DKIM': 'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400',
      'DMARC': 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
    };
    return classes[type] || 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400';
  }

  getStatusBadgeClass(status: string): string {
    return status === 'Active'
      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
      : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400';
  }

  needsPriority(type: string): boolean {
    return type === 'MX' || type === 'SRV';
  }
}
