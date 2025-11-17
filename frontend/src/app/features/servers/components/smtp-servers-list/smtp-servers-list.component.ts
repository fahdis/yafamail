import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ServersService, SmtpServer } from '../../../../services/servers.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { TableColumn, TableAction } from '../../../../shared/components/data-table/data-table.component';

@Component({
  selector: 'app-smtp-servers-list',
  templateUrl: './smtp-servers-list.component.html',
  styles: []
})
export class SmtpServersListComponent implements OnInit {
  servers: SmtpServer[] = [];
  loading = false;
  statusFilter = '';

  columns: TableColumn[] = [
    { key: 'id', label: 'ID', sortable: true, width: '80px' },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'provider_name', label: 'Provider', sortable: true },
    { key: 'host_name', label: 'Host', sortable: true },
    { key: 'encryption_type', label: 'Encryption', sortable: true },
    { key: 'smtp_port', label: 'Port', sortable: true },
    { key: 'users_count', label: 'Users', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'expiration_date', label: 'Expires', sortable: true },
  ];

  actions: TableAction[] = [
    {
      label: 'Edit',
      icon: '✏️',
      action: (row: SmtpServer) => this.editServer(row.id),
      variant: 'primary',
    },
    {
      label: 'Delete',
      icon: '🗑️',
      action: (row: SmtpServer) => this.deleteServer(row),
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
    this.serversService.getSmtpServers(1, 20, '', this.statusFilter).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.servers = response.data;
        }
        this.loading = false;
      },
      error: (err) => {
        this.toast.error('Failed to load SMTP servers');
        this.loading = false;
      }
    });
  }

  createServer(): void {
    this.router.navigate(['/servers/smtp/new']);
  }

  editServer(id: number): void {
    this.router.navigate(['/servers/smtp/edit', id]);
  }

  deleteServer(server: SmtpServer): void {
    if (confirm(`Are you sure you want to delete ${server.name}?`)) {
      this.serversService.deleteSmtpServer(server.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('SMTP server deleted successfully');
            this.loadServers();
          } else {
            this.toast.error(response.message || 'Failed to delete server');
          }
        },
        error: (err) => {
          this.toast.error('Failed to delete SMTP server');
        }
      });
    }
  }
}

