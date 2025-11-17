import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ServersService, MtaServer } from '../../../../services/servers.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { TableColumn, TableAction } from '../../../../shared/components/data-table/data-table.component';

@Component({
  selector: 'app-mta-servers-list',
  templateUrl: './mta-servers-list.component.html',
  styles: []
})
export class MtaServersListComponent implements OnInit, AfterViewInit {
  servers: MtaServer[] = [];
  loading = false;
  statusFilter = '';

  columns: TableColumn[] = [];

  @ViewChild('serverTemplate') serverTemplate!: TemplateRef<any>;
  @ViewChild('networkTemplate') networkTemplate!: TemplateRef<any>;
  @ViewChild('statusTemplate') statusTemplate!: TemplateRef<any>;
  @ViewChild('securityTemplate') securityTemplate!: TemplateRef<any>;

  actions: TableAction[] = [
    {
      label: 'View',
      icon: '👁️',
      action: (row: MtaServer) => this.viewServer(row.id),
      variant: 'secondary',
    },
    {
      label: 'Edit',
      icon: '✏️',
      action: (row: MtaServer) => this.editServer(row.id),
      variant: 'primary',
    },
    {
      label: 'Delete',
      icon: '🗑️',
      action: (row: MtaServer) => this.deleteServer(row),
      variant: 'danger',
    },
  ];

  constructor(
    private serversService: ServersService,
    private router: Router,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadServers();
  }

  ngAfterViewInit(): void {
    this.columns = [
      { key: 'name', label: 'Server', sortable: true, template: this.serverTemplate },
      { key: 'host_name', label: 'Network', sortable: true, template: this.networkTemplate },
      { key: 'status', label: 'Status', sortable: true, template: this.statusTemplate },
      { key: 'is_installed', label: 'Security', sortable: true, template: this.securityTemplate },
    ];
    this.cdr.detectChanges();
  }

  loadServers(): void {
    this.loading = true;
    this.serversService.getMtaServers(1, 20, '', this.statusFilter).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.servers = response.data;
        }
        this.loading = false;
      },
      error: (err) => {
        this.toast.error('Failed to load MTA servers');
        this.loading = false;
      }
    });
  }

  createServer(): void {
    this.router.navigate(['/servers/mta/new']);
  }

  editServer(id: number): void {
    this.router.navigate(['/servers/mta/edit', id]);
  }

  viewServer(id: number): void {
    this.router.navigate(['/servers/mta/show', id]);
  }

  deleteServer(server: MtaServer): void {
    if (confirm(`Are you sure you want to delete ${server.name}?`)) {
      this.serversService.deleteMtaServer(server.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('MTA server deleted successfully');
            this.loadServers();
          } else {
            this.toast.error(response.message || 'Failed to delete server');
          }
        },
        error: (err) => {
          this.toast.error('Failed to delete MTA server');
        }
      });
    }
  }
}

