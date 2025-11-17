import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService, ApiResponse } from '../core/services/api.service';

export interface DashboardStats {
  servers: number;
  ips: number;
  affiliate_networks: number;
  offers: number;
  tests: number;
  drops: number;
  earnings: string;
  clicks: number;
  conversions: number;
  sent: number;
  delivered: number;
  bounced: number;
  opened?: number;
  clicked?: number;
  target_sent?: number;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  constructor(private api: ApiService) {}

  getStats(): Observable<ApiResponse<DashboardStats>> {
    return this.api.get<ApiResponse<DashboardStats>>('dashboard/stats');
  }
}

