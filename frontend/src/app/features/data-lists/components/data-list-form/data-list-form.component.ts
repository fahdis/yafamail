import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DataListsService, CreateDataListRequest, DataProvider } from '../../../../services/data-lists.service';
import { ToastService } from '../../../../shared/services/toast.service';

interface UpdateDataListRequest {
  name?: string;
  data_provider_id?: number;
  isp_id?: number;
  table_name?: string;
  table_schema?: string;
  status?: string;
  total_count?: number;
  encrypt_emails?: string;
}

@Component({
  selector: 'app-data-list-form',
  templateUrl: './data-list-form.component.html',
  styles: []
})
export class DataListFormComponent implements OnInit {
  listForm: FormGroup;
  isEditMode = false;
  listId?: number;
  loading = false;
  providers: DataProvider[] = [];

  statusOptions = [
    { value: 'Activated', label: 'Activated' },
    { value: 'Inactivated', label: 'Inactivated' },
  ];

  encryptOptions = [
    { value: 'Yes', label: 'Yes' },
    { value: 'No', label: 'No' },
  ];

  get providerOptions() {
    return this.providers.map(p => ({ value: p.id, label: p.name }));
  }

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private dataListsService: DataListsService,
    private toast: ToastService
  ) {
    this.listForm = this.fb.group({
      name: ['', [Validators.required]],
      data_provider_id: ['', [Validators.required]],
      isp_id: ['', [Validators.required]],
      table_name: ['', [Validators.required]],
      table_schema: ['', [Validators.required]],
      total_count: [0],
      encrypt_emails: ['No'],
      status: ['Inactivated'],
    });
  }

  ngOnInit(): void {
    this.loadProviders();
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.listId = +id;
      this.loadList();
    }
  }

  loadProviders(): void {
    this.dataListsService.getProviders().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.providers = response.data;
        }
      }
    });
  }

  loadList(): void {
    if (!this.listId) return;

    this.dataListsService.getDataList(this.listId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.listForm.patchValue({
            name: response.data.name,
            data_provider_id: response.data.data_provider_id,
            isp_id: response.data.isp_id,
            table_name: response.data.table_name,
            table_schema: response.data.table_schema,
            total_count: response.data.total_count,
            encrypt_emails: response.data.encrypt_emails,
            status: response.data.status,
          });
        }
      },
      error: (err) => {
        this.toast.error('Failed to load data list');
        this.router.navigate(['/data-lists']);
      }
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.listForm.get(fieldName);
    if (field?.hasError('required') && field.touched) {
      return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1).replace('_', ' ')} is required`;
    }
    return '';
  }

  onSubmit(): void {
    if (this.listForm.invalid) {
      this.listForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formValue = this.listForm.value;

    if (this.isEditMode && this.listId) {
      const updateData: UpdateDataListRequest = formValue;
      this.dataListsService.updateDataList(this.listId, updateData).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Data list updated successfully');
            this.router.navigate(['/data-lists']);
          } else {
            this.toast.error(response.message || 'Failed to update data list');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to update data list');
          this.loading = false;
        }
      });
    } else {
      const createData: CreateDataListRequest = formValue;
      this.dataListsService.createDataList(createData).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Data list created successfully');
            this.router.navigate(['/data-lists']);
          } else {
            this.toast.error(response.message || 'Failed to create data list');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to create data list');
          this.loading = false;
        }
      });
    }
  }

  cancel(): void {
    this.router.navigate(['/data-lists']);
  }
}

