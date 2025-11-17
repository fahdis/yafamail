import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService, ApiResponse } from '../core/services/api.service';

export interface ApplicationSettings {
  name: string;
  company: string;
  pmta_version: 'v4' | 'v45' | 'v5';
  upload_center_id?: number;
  webmail_server_id?: number;
  pmta_config_type: 'default' | 'custom';
  pmta_http_port: string;
  pmta_firewall_ips_domains: string;
  new_tab_open: 'same' | 'new';
  optizmo_token: string;
  bit_shortlinks_token: string;
  sidebar_behaviour: 'closed' | 'expended';
  gcloud_bucket_size: string;
  gcloud_object_size: string;
  ssl_email: string;
  suppression_timer: string;
  tracking_enc_key: string;
  base_url: string;
}

export interface UpdateSettingsRequest {
  name?: string;
  company?: string;
  pmta_version?: 'v4' | 'v45' | 'v5';
  upload_center_id?: number;
  webmail_server_id?: number;
  pmta_config_type?: 'default' | 'custom';
  pmta_http_port?: string;
  pmta_firewall_ips_domains?: string;
  new_tab_open?: 'same' | 'new';
  optizmo_token?: string;
  bit_shortlinks_token?: string;
  sidebar_behaviour?: 'closed' | 'expended';
  gcloud_bucket_size?: string;
  gcloud_object_size?: string;
  ssl_email?: string;
  suppression_timer?: string;
  tracking_enc_key?: string;
  mta_header?: string;
  smtp_header?: string;
  gcloud_cert?: string;
}

export interface ServerOption {
  id: number;
  name: string;
  provider_name: string;
  main_ip: string;
}

export interface Templates {
  mta_header: string;
  smtp_header: string;
  gcloud_cert: string;
}

@Injectable({
  providedIn: 'root'
})
export class SettingsService {
  constructor(private api: ApiService) {}

  getSettings(): Observable<ApiResponse<ApplicationSettings>> {
    return this.api.get<ApiResponse<ApplicationSettings>>('settings');
  }

  updateSettings(settings: UpdateSettingsRequest): Observable<ApiResponse<ApplicationSettings>> {
    return this.api.put<ApiResponse<ApplicationSettings>>('settings', settings);
  }

  getServers(): Observable<ApiResponse<ServerOption[]>> {
    return this.api.get<ApiResponse<ServerOption[]>>('settings/servers');
  }

  getTemplates(): Observable<ApiResponse<Templates>> {
    return this.api.get<ApiResponse<Templates>>('settings/templates');
  }
}

