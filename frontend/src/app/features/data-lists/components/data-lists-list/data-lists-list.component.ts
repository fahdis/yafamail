import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DataListsService, DataList } from '../../../../services/data-lists.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { TableColumn, TableAction } from '../../../../shared/components/data-table/data-table.component';

@Component({
  selector: 'app-data-lists-list',
  templateUrl: './data-lists-list.component.html',
  styles: []
})
export class DataListsListComponent implements OnInit {
  lists: DataList[] = [];
  loading = false;
  statusFilter = '';

  columns: TableColumn[] = [
    { key: 'id', label: 'ID', sortable: true, width: '80px' },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'data_provider_name', label: 'Provider', sortable: true },
    { key: 'isp_name', label: 'ISP', sortable: true },
    { key: 'table_name', label: 'Table Name', sortable: true },
    { key: 'table_schema', label: 'Schema', sortable: true },
    { key: 'total_count', label: 'Total Count', sortable: true },
    { key: 'encrypt_emails', label: 'Encrypt', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'created_date', label: 'Created', sortable: true },
  ];

  actions: TableAction[] = [
    {
      label: 'Edit',
      icon: '✏️',
      action: (row: DataList) => this.editList(row.id),
      variant: 'primary',
    },
    {
      label: 'Delete',
      icon: '🗑️',
      action: (row: DataList) => this.deleteList(row),
      variant: 'danger',
    },
  ];

  constructor(
    private dataListsService: DataListsService,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.loadLists();
  }

  loadLists(): void {
    this.loading = true;
    this.dataListsService.getDataLists(1, 20, '', this.statusFilter).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.lists = response.data;
        }
        this.loading = false;
      },
      error: (err) => {
        this.toast.error('Failed to load data lists');
        this.loading = false;
      }
    });
  }

  createList(): void {
    this.router.navigate(['/data-lists/new']);
  }

  editList(id: number): void {
    this.router.navigate(['/data-lists/edit', id]);
  }

  deleteList(list: DataList): void {
    if (confirm(`Are you sure you want to delete "${list.name}"? This will also delete the associated database table.`)) {
      this.dataListsService.deleteDataList(list.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Data list deleted successfully');
            this.loadLists();
          } else {
            this.toast.error(response.message || 'Failed to delete data list');
          }
        },
        error: (err) => {
          this.toast.error('Failed to delete data list');
        }
      });
    }
  }
}

