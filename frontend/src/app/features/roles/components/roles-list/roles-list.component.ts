import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { RolesService } from '../../../../services/roles.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { Role } from '../../models/role.model';

@Component({
  selector: 'app-roles-list',
  templateUrl: './roles-list.component.html',
  styleUrls: ['./roles-list.component.scss']
})
export class RolesListComponent implements OnInit {
  roles: Role[] = [];
  isLoading = false;
  total = 0;
  page = 1;
  perPage = 20;

  columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'name', label: 'Role Name', sortable: true },
    { key: 'type', label: 'Type', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'permissions_count', label: 'Permissions', sortable: false },
    { key: 'created_at', label: 'Created', sortable: true },
  ];

  actions = [
    {
      label: 'Edit',
      variant: 'primary' as const,
      handler: (role: Role) => this.editRole(role)
    },
    {
      label: 'Delete',
      variant: 'danger' as const,
      handler: (role: Role) => this.deleteRole(role),
      condition: (role: Role) => role.id !== 1 // Prevent deleting super admin role
    }
  ];

  constructor(
    private rolesService: RolesService,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.loadRoles();
  }

  loadRoles(): void {
    this.isLoading = true;

    this.rolesService.getRoles({ page: this.page, per_page: this.perPage }).subscribe({
      next: (response) => {
        this.roles = response.data.map(role => ({
          ...role,
          permissions_count: role.permissions?.length || 0
        }));
        this.total = response.total;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading roles:', error);
        this.toast.error('Failed to load roles');
        this.isLoading = false;
      }
    });
  }

  editRole(role: Role): void {
    this.router.navigate(['/roles/edit', role.id]);
  }

  deleteRole(role: Role): void {
    if (!role.id) return;

    const confirmed = confirm(`Are you sure you want to delete the role "${role.name}"? This action cannot be undone.`);

    if (confirmed) {
      this.rolesService.deleteRole(role.id).subscribe({
        next: (response) => {
          this.toast.success(response.message || 'Role deleted successfully');
          this.loadRoles();
        },
        error: (error) => {
          console.error('Error deleting role:', error);
          this.toast.error(error.error?.message || 'Failed to delete role');
        }
      });
    }
  }

  createRole(): void {
    this.router.navigate(['/roles/new']);
  }

  onPageChange(page: number): void {
    this.page = page;
    this.loadRoles();
  }

  getStatusBadgeClass(status: string): string {
    return status === 'Activated' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
           'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
  }

  getTypeBadgeClass(type: string): string {
    return type === 'Admin Based Role' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' :
           'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
  }
}
