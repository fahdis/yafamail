import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ServersService, MtaServer } from '../../../../services/servers.service';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'app-mta-server-show',
  templateUrl: './mta-server-show.component.html',
  styles: []
})
export class MtaServerShowComponent implements OnInit, OnDestroy {
  server?: MtaServer;
  loading = true;
  private subscriptions = new Subscription();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private serversService: ServersService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.toast.error('Invalid server id');
      this.router.navigate(['/servers/mta']);
      return;
    }

    this.loadServer(id);
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  get statusBadge(): string {
    if (!this.server) {
      return 'bg-gray-100 text-gray-600';
    }
    return this.server.status === 'Activated'
      ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white'
      : 'bg-gradient-to-r from-rose-500 to-red-600 text-white';
  }

  get connectivityBadge(): string {
    if (!this.server?.ssh_connectivity_status) {
      return 'bg-gray-100 text-gray-600';
    }
    if (this.server.ssh_connectivity_status === 'Connected') {
      return 'bg-emerald-100 text-emerald-700';
    }
    if (this.server.ssh_connectivity_status === 'Down') {
      return 'bg-rose-100 text-rose-700';
    }
    return 'bg-amber-100 text-amber-700';
  }

  get installBadge(): string {
    if (this.server?.is_installed) {
      return 'bg-emerald-100 text-emerald-700';
    }
    return 'bg-amber-100 text-amber-700';
  }

  get securityBadge(): string {
    if (this.server?.dkim_installed && this.server?.dmarc_installed) {
      return 'bg-emerald-100 text-emerald-700';
    }
    if (this.server?.dkim_installed || this.server?.dmarc_installed) {
      return 'bg-amber-100 text-amber-700';
    }
    return 'bg-rose-100 text-rose-700';
  }

  openManage(): void {
    if (this.server?.main_ip) {
      window.open(`http://${this.server.main_ip}`, '_blank');
    }
  }

  editServer(): void {
    if (this.server) {
      this.router.navigate(['/servers/mta/edit', this.server.id]);
    }
  }

  goBack(): void {
    this.router.navigate(['/servers/mta']);
  }

  private loadServer(id: number): void {
    this.loading = true;
    const sub = this.serversService.getMtaServer(id).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.server = response.data;
        } else {
          this.toast.error(response.message || 'Unable to load server');
          this.router.navigate(['/servers/mta']);
        }
        this.loading = false;
      },
      error: () => {
        this.toast.error('Failed to load server');
        this.loading = false;
        this.router.navigate(['/servers/mta']);
      }
    });

    this.subscriptions.add(sub);
  }
}

