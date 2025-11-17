import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ServersService, ManagementServer } from '../../../../services/servers.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { TableColumn, TableAction } from '../../../../shared/components/data-table/data-table.component';

@Component({
  selector: 'app-management-servers-list',
  templateUrl: './management-servers-list.component.html',
  styles: []
})
export class ManagementServersListComponent implements OnInit {
  servers: ManagementServer[] = [];
  loading = false;
  statusFilter = '';

  columns: TableColumn[] = [
    { key: 'id', label: 'ID', sortable: true, width: '80px' },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'provider_name', label: 'Provider', sortable: true },
    { key: 'host_name', label: 'Host', sortable: true },
    { key: 'main_ip', label: 'Main IP', sortable: true },
    { key: 'ssh_username', label: 'SSH User', sortable: true },
    { key: 'ssh_port', label: 'SSH Port', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'expiration_date', label: 'Expires', sortable: true },
  ];

  actions: TableAction[] = [
    {
      label: 'Edit',
      icon: '✏️',
      action: (row: ManagementServer) => this.editServer(row.id),
      variant: 'primary',
    },
    {
      label: 'Delete',
      icon: '🗑️',
      action: (row: ManagementServer) => this.deleteServer(row),
      variant: 'danger',
    },
  ];

  constructor(
    private serversService: ServersService,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.loadServers();
  }

  loadServers(): void {
    this.loading = true;
    this.serversService.getManagementServers(1, 20, '', this.statusFilter).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.servers = response.data;
        }
        this.loading = false;
      },
      error: (err) => {
        this.toast.error('Failed to load management servers');
        this.loading = false;
      }
    });
  }

  createServer(): void {
    this.router.navigate(['/servers/management/new']);
  }

  editServer(id: number): void {
    this.router.navigate(['/servers/management/edit', id]);
  }

  deleteServer(server: ManagementServer): void {
    if (confirm(`Are you sure you want to delete ${server.name}?`)) {
      this.serversService.deleteManagementServer(server.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Management server deleted successfully');
            this.loadServers();
          } else {
            this.toast.error(response.message || 'Failed to delete server');
          }
        },
        error: (err) => {
          this.toast.error('Failed to delete management server');
        }
      });
    }
  }
}

