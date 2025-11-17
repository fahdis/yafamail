import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService, ApiResponse, PaginatedResponse } from '../core/services/api.service';

export interface ProductionProcess {
  id: number;
  process_id?: string;
  process_type: string;
  status: string;
  start_time: string;
  finish_time?: string;
  progress?: number;
  delivered?: number;
  hard_bounced?: number;
  servers_ids?: string;
  offer_id?: number;
  list_id?: number;
}

export interface ProductionStatistics {
  mta: {
    total: number;
    drops: number;
    tests: number;
    sent: number;
    delivered: number;
    bounced: number;
  };
  smtp: {
    total: number;
    drops: number;
    tests: number;
    sent: number;
    delivered: number;
    bounced: number;
  };
  combined: {
    total: number;
    drops: number;
    tests: number;
    sent: number;
    delivered: number;
    bounced: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class ProductionService {
  constructor(private api: ApiService) {}

  getMtaProcesses(
    page = 1,
    perPage = 20,
    processType = '',
    status = '',
    dateFrom = '',
    dateTo = ''
  ): Observable<PaginatedResponse<ProductionProcess>> {
    const params: any = { page, per_page: perPage };
    if (processType) params.process_type = processType;
    if (status) params.status = status;
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;
    return this.api.get<PaginatedResponse<ProductionProcess>>('production/mta-processes', params);
  }

  getSmtpProcesses(
    page = 1,
    perPage = 20,
    processType = '',
    status = '',
    dateFrom = '',
    dateTo = ''
  ): Observable<PaginatedResponse<ProductionProcess>> {
    const params: any = { page, per_page: perPage };
    if (processType) params.process_type = processType;
    if (status) params.status = status;
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;
    return this.api.get<PaginatedResponse<ProductionProcess>>('production/smtp-processes', params);
  }

  getProcess(id: number, type: 'mta' | 'smtp' = 'mta'): Observable<ApiResponse<ProductionProcess>> {
    return this.api.get<ApiResponse<ProductionProcess>>(`production/process?id=${id}&type=${type}`);
  }

  getStatistics(dateFrom = '', dateTo = ''): Observable<ApiResponse<ProductionStatistics>> {
    const params: any = {};
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;
    return this.api.get<ApiResponse<ProductionStatistics>>('production/statistics', params);
  }

  deleteProcess(id: number, type: 'mta' | 'smtp' = 'mta'): Observable<ApiResponse<void>> {
    return this.api.delete<ApiResponse<void>>(`production/process?id=${id}&type=${type}`);
  }
}

