import { Component, OnInit } from '@angular/core';
import { ProductionService, ProductionProcess } from '../../../../services/production.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { TableColumn, TableAction } from '../../../../shared/components/data-table/data-table.component';

@Component({
  selector: 'app-smtp-processes',
  templateUrl: './smtp-processes.component.html',
  styles: []
})
export class SmtpProcessesComponent implements OnInit {
  processes: ProductionProcess[] = [];
  loading = false;
  processTypeFilter = '';
  statusFilter = '';
  dateFrom = new Date().toISOString().split('T')[0];
  dateTo = new Date().toISOString().split('T')[0];

  columns: TableColumn[] = [
    { key: 'id', label: 'ID', sortable: true, width: '80px' },
    { key: 'process_id', label: 'Process ID', sortable: true },
    { key: 'process_type', label: 'Type', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'progress', label: 'Progress', sortable: true },
    { key: 'delivered', label: 'Delivered', sortable: true },
    { key: 'hard_bounced', label: 'Bounced', sortable: true },
    { key: 'start_time', label: 'Start Time', sortable: true },
    { key: 'finish_time', label: 'Finish Time', sortable: true },
  ];

  actions: TableAction[] = [
    {
      label: 'View',
      icon: '👁️',
      action: (row: ProductionProcess) => this.viewProcess(row.id),
      variant: 'primary',
    },
    {
      label: 'Delete',
      icon: '🗑️',
      action: (row: ProductionProcess) => this.deleteProcess(row),
      variant: 'danger',
    },
  ];

  constructor(
    private productionService: ProductionService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.loadProcesses();
  }

  loadProcesses(): void {
    this.loading = true;
    this.productionService.getSmtpProcesses(
      1,
      20,
      this.processTypeFilter,
      this.statusFilter,
      this.dateFrom,
      this.dateTo
    ).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.processes = response.data;
        }
        this.loading = false;
      },
      error: (err) => {
        this.toast.error('Failed to load SMTP processes');
        this.loading = false;
      }
    });
  }

  viewProcess(id: number): void {
    // TODO: Implement process detail view
    this.toast.info('Process detail view coming soon');
  }

  deleteProcess(process: ProductionProcess): void {
    if (confirm(`Are you sure you want to delete process ${process.id}?`)) {
      this.productionService.deleteProcess(process.id, 'smtp').subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Process deleted successfully');
            this.loadProcesses();
          } else {
            this.toast.error(response.message || 'Failed to delete process');
          }
        },
        error: (err) => {
          this.toast.error('Failed to delete process');
        }
      });
    }
  }
}

