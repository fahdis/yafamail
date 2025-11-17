import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService, ApiResponse, PaginatedResponse } from '../core/services/api.service';

export interface MtaServer {
  id: number;
  provider_id?: number;
  provider_name: string;
  name: string;
  host?: string;
  host_name?: string;
  main_ip?: string;
  ssh_username?: string;
  ssh_login_type?: string;
  ssh_port?: number;
  port?: number;
  username?: string;
  status: string;
  expiration_date?: string;
  ips_count?: number;
  ssh_connectivity_status?: string;
  is_installed?: boolean;
  dkim_installed?: boolean;
  dmarc_installed?: boolean;
  created_by?: string;
  last_updated_by?: string;
  created?: string;
  updated?: string;
}

export interface CreateMtaServerRequest {
  name: string;
  host: string;
  port?: number;
  username: string;
  password: string;
  provider_id?: number;
  provider_name?: string;
  status?: string;
}

export interface UpdateMtaServerRequest {
  name?: string;
  host?: string;
  port?: number;
  username?: string;
  password?: string;
  provider_id?: number;
  provider_name?: string;
  status?: string;
}

export interface SmtpServer {
  id: number;
  provider_id: number;
  provider_name: string;
  name: string;
  host_name?: string;
  encryption_type: string;
  smtp_port: number;
  users_count: number;
  status: string;
  expiration_date?: string;
  created?: string;
  last_updated?: string;
}

export interface CreateSmtpServerRequest {
  name: string;
  provider_id: number;
  provider_name: string;
  host_name?: string;
  encryption_type?: string;
  smtp_port?: number;
  users_count?: number;
  expiration_date?: string;
  status?: string;
}

export interface UpdateSmtpServerRequest {
  name?: string;
  provider_id?: number;
  provider_name?: string;
  host_name?: string;
  encryption_type?: string;
  smtp_port?: number;
  users_count?: number;
  expiration_date?: string;
  status?: string;
}

export interface ManagementServer {
  id: number;
  provider_id: number;
  provider_name: string;
  name: string;
  host_name?: string;
  main_ip: string;
  ssh_login_type: string;
  ssh_username: string;
  ssh_port: number;
  status: string;
  expiration_date?: string;
  created_date?: string;
  last_updated_date?: string;
}

export interface CreateManagementServerRequest {
  name: string;
  provider_id: number;
  provider_name: string;
  main_ip: string;
  ssh_username: string;
  host_name?: string;
  ssh_login_type?: string;
  ssh_password?: string;
  ssh_pem_content?: string;
  ssh_passphrase?: string;
  ssh_port?: number;
  expiration_date?: string;
  status?: string;
}

export interface UpdateManagementServerRequest {
  name?: string;
  provider_id?: number;
  provider_name?: string;
  main_ip?: string;
  ssh_username?: string;
  host_name?: string;
  ssh_login_type?: string;
  ssh_password?: string;
  ssh_pem_content?: string;
  ssh_passphrase?: string;
  ssh_port?: number;
  expiration_date?: string;
  status?: string;
}

export interface ServerStats {
  mta: {
    total: number;
    active: number;
    inactive: number;
  };
  smtp: {
    total: number;
    active: number;
    inactive: number;
  };
  management: {
    total: number;
    active: number;
    inactive: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class ServersService {
  constructor(private api: ApiService) {}

  getMtaServers(page = 1, perPage = 20, search = '', status = ''): Observable<PaginatedResponse<MtaServer>> {
    const params: any = { page, per_page: perPage };
    if (search) params.search = search;
    if (status) params.status = status;
    return this.api.get<PaginatedResponse<MtaServer>>('servers/mta', params);
  }

  getMtaServer(id: number): Observable<ApiResponse<MtaServer>> {
    return this.api.get<ApiResponse<MtaServer>>(`servers/mta/show?id=${id}`);
  }

  createMtaServer(server: CreateMtaServerRequest): Observable<ApiResponse<MtaServer>> {
    return this.api.post<ApiResponse<MtaServer>>('servers/mta', server);
  }

  updateMtaServer(id: number, server: UpdateMtaServerRequest): Observable<ApiResponse<MtaServer>> {
    return this.api.put<ApiResponse<MtaServer>>(`servers/mta/update?id=${id}`, server);
  }

  deleteMtaServer(id: number): Observable<ApiResponse<void>> {
    return this.api.delete<ApiResponse<void>>(`servers/mta/delete?id=${id}`);
  }

  getSmtpServers(page = 1, perPage = 20, search = '', status = ''): Observable<PaginatedResponse<SmtpServer>> {
    const params: any = { page, per_page: perPage };
    if (search) params.search = search;
    if (status) params.status = status;
    return this.api.get<PaginatedResponse<SmtpServer>>('servers/smtp', params);
  }

  getSmtpServer(id: number): Observable<ApiResponse<SmtpServer>> {
    return this.api.get<ApiResponse<SmtpServer>>(`servers/smtp/show?id=${id}`);
  }

  createSmtpServer(server: CreateSmtpServerRequest): Observable<ApiResponse<SmtpServer>> {
    return this.api.post<ApiResponse<SmtpServer>>('servers/smtp', server);
  }

  updateSmtpServer(id: number, server: UpdateSmtpServerRequest): Observable<ApiResponse<SmtpServer>> {
    return this.api.put<ApiResponse<SmtpServer>>(`servers/smtp/update?id=${id}`, server);
  }

  deleteSmtpServer(id: number): Observable<ApiResponse<void>> {
    return this.api.delete<ApiResponse<void>>(`servers/smtp/delete?id=${id}`);
  }

  getManagementServers(page = 1, perPage = 20, search = '', status = ''): Observable<PaginatedResponse<ManagementServer>> {
    const params: any = { page, per_page: perPage };
    if (search) params.search = search;
    if (status) params.status = status;
    return this.api.get<PaginatedResponse<ManagementServer>>('servers/management', params);
  }

  getManagementServer(id: number): Observable<ApiResponse<ManagementServer>> {
    return this.api.get<ApiResponse<ManagementServer>>(`servers/management/show?id=${id}`);
  }

  createManagementServer(server: CreateManagementServerRequest): Observable<ApiResponse<ManagementServer>> {
    return this.api.post<ApiResponse<ManagementServer>>('servers/management', server);
  }

  updateManagementServer(id: number, server: UpdateManagementServerRequest): Observable<ApiResponse<ManagementServer>> {
    return this.api.put<ApiResponse<ManagementServer>>(`servers/management/update?id=${id}`, server);
  }

  deleteManagementServer(id: number): Observable<ApiResponse<void>> {
    return this.api.delete<ApiResponse<void>>(`servers/management/delete?id=${id}`);
  }

  getStats(): Observable<ApiResponse<ServerStats>> {
    return this.api.get<ApiResponse<ServerStats>>('servers/stats');
  }
}

