import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UsersService, User, FilterParams } from '../../../../services/users.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { TableColumn, TableAction } from '../../../../shared/components/data-table/data-table.component';

@Component({
  selector: 'app-users-list',
  templateUrl: './users-list.component.html',
  styles: []
})
export class UsersListComponent implements OnInit {
  users: User[] = [];
  loading = false;
  selectedUserIds: number[] = [];
  showBulkActions = false;
  showFilters = false;

  // Filter values
  filters: FilterParams = {
    status: undefined,
    master_access: undefined,
    super_user: undefined,
    production_id: undefined,
    search: '',
  };

  columns: TableColumn[] = [
    { key: 'id', label: 'ID', sortable: true, width: '80px' },
    { key: 'avatar', label: 'Avatar', sortable: false, width: '80px' },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'first_name', label: 'First Name', sortable: true },
    { key: 'last_name', label: 'Last Name', sortable: true },
    { key: 'production_id', label: 'Prod. ID', sortable: true, width: '100px' },
    { key: 'status', label: 'Status', sortable: true, width: '120px' },
    { key: 'master_access', label: 'Master Access', sortable: true, width: '130px' },
    { key: 'super_user', label: 'Super User', sortable: true, width: '120px' },
    { key: 'created', label: 'Created', sortable: true, width: '150px' },
  ];

  actions: TableAction[] = [
    {
      label: 'Edit',
      icon: '✏️',
      action: (row: User) => this.editUser(row.id),
      variant: 'primary',
    },
    {
      label: 'Delete',
      icon: '🗑️',
      action: (row: User) => this.deleteUser(row),
      variant: 'danger',
    },
  ];

  constructor(
    private usersService: UsersService,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.usersService.getUsersWithFilters(this.filters).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.users = response.data;
        }
        this.loading = false;
      },
      error: (err) => {
        this.toast.error('Failed to load users');
        this.loading = false;
      }
    });
  }

  createUser(): void {
    this.router.navigate(['/users/new']);
  }

  editUser(id: number): void {
    this.router.navigate(['/users/edit', id]);
  }

  deleteUser(user: User): void {
    if (confirm(`Are you sure you want to delete ${user.email}?`)) {
      this.usersService.deleteUser(user.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('User deleted successfully');
            this.loadUsers();
          } else {
            this.toast.error(response.message || 'Failed to delete user');
          }
        },
        error: (err) => {
          this.toast.error('Failed to delete user');
        }
      });
    }
  }

  // Bulk selection
  toggleUserSelection(userId: number, event: Event): void {
    const checkbox = event.target as HTMLInputElement;
    if (checkbox.checked) {
      if (!this.selectedUserIds.includes(userId)) {
        this.selectedUserIds.push(userId);
      }
    } else {
      this.selectedUserIds = this.selectedUserIds.filter(id => id !== userId);
    }
    this.updateBulkActionsVisibility();
  }

  toggleSelectAll(event: Event): void {
    const checkbox = event.target as HTMLInputElement;
    if (checkbox.checked) {
      this.selectedUserIds = this.users.map(user => user.id);
    } else {
      this.selectedUserIds = [];
    }
    this.updateBulkActionsVisibility();
  }

  isSelected(userId: number): boolean {
    return this.selectedUserIds.includes(userId);
  }

  isAllSelected(): boolean {
    return this.users.length > 0 && this.selectedUserIds.length === this.users.length;
  }

  updateBulkActionsVisibility(): void {
    this.showBulkActions = this.selectedUserIds.length > 0;
  }

  // Bulk actions
  bulkActivate(): void {
    if (this.selectedUserIds.length === 0) return;

    if (confirm(`Activate ${this.selectedUserIds.length} selected user(s)?`)) {
      this.loading = true;
      this.usersService.bulkActivate(this.selectedUserIds).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success(`${response.data?.affected_count || this.selectedUserIds.length} user(s) activated successfully`);
            this.selectedUserIds = [];
            this.updateBulkActionsVisibility();
            this.loadUsers();
          } else {
            this.toast.error(response.message || 'Failed to activate users');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to activate users');
          this.loading = false;
        }
      });
    }
  }

  bulkInactivate(): void {
    if (this.selectedUserIds.length === 0) return;

    if (confirm(`Inactivate ${this.selectedUserIds.length} selected user(s)?`)) {
      this.loading = true;
      this.usersService.bulkInactivate(this.selectedUserIds).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success(`${response.data?.affected_count || this.selectedUserIds.length} user(s) inactivated successfully`);
            this.selectedUserIds = [];
            this.updateBulkActionsVisibility();
            this.loadUsers();
          } else {
            this.toast.error(response.message || 'Failed to inactivate users');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to inactivate users');
          this.loading = false;
        }
      });
    }
  }

  bulkDelete(): void {
    if (this.selectedUserIds.length === 0) return;

    if (confirm(`Delete ${this.selectedUserIds.length} selected user(s)? This action cannot be undone.`)) {
      this.loading = true;
      this.usersService.bulkDelete(this.selectedUserIds).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success(`${response.data?.affected_count || this.selectedUserIds.length} user(s) deleted successfully`);
            this.selectedUserIds = [];
            this.updateBulkActionsVisibility();
            this.loadUsers();
          } else {
            this.toast.error(response.message || 'Failed to delete users');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to delete users');
          this.loading = false;
        }
      });
    }
  }

  // Filters
  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  applyFilters(): void {
    this.loadUsers();
  }

  clearFilters(): void {
    this.filters = {
      status: undefined,
      master_access: undefined,
      super_user: undefined,
      production_id: undefined,
      search: '',
    };
    this.loadUsers();
  }

  // Export
  exportUsers(): void {
    this.loading = true;
    this.usersService.exportUsers(this.filters).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `users-export-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        window.URL.revokeObjectURL(url);
        this.toast.success('Users exported successfully');
        this.loading = false;
      },
      error: (err) => {
        this.toast.error('Failed to export users');
        this.loading = false;
      }
    });
  }

  // Helper methods for status rendering
  getStatusBadgeClass(status: string): string {
    return status === 'Activated'
      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
      : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400';
  }

  getMasterAccessBadgeClass(masterAccess: string): string {
    return masterAccess === 'Enabled'
      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
      : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400';
  }
}
