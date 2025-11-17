import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService, ApiResponse, PaginatedResponse } from '../core/services/api.service';

export interface AffiliateNetwork {
  id: number;
  status: string;
  affiliate_id?: number;
  name: string;
  network_id?: string;
  api_type?: string;
  website?: string;
  created_by?: number;
  created?: string;
  updated?: string;
}

export interface CreateAffiliateNetworkRequest {
  name: string;
  status?: string;
  affiliate_id?: number;
  network_id?: string;
  api_type?: string;
  api_key?: string;
  api_secret?: string;
  website?: string;
}

export interface UpdateAffiliateNetworkRequest {
  name?: string;
  status?: string;
  affiliate_id?: number;
  network_id?: string;
  api_type?: string;
  api_key?: string;
  api_secret?: string;
  website?: string;
}

export interface AffiliateNetworkStatistics {
  networks: {
    total: number;
    active: number;
    inactive: number;
  };
  offers: {
    total: number;
    active: number;
    inactive: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AffiliateNetworksService {
  constructor(private api: ApiService) {}

  getNetworks(page = 1, perPage = 20, search = '', status = ''): Observable<PaginatedResponse<AffiliateNetwork>> {
    const params: any = { page, per_page: perPage };
    if (search) params.search = search;
    if (status) params.status = status;
    return this.api.get<PaginatedResponse<AffiliateNetwork>>('affiliate-networks', params);
  }

  getNetwork(id: number): Observable<ApiResponse<AffiliateNetwork>> {
    return this.api.get<ApiResponse<AffiliateNetwork>>(`affiliate-networks/show?id=${id}`);
  }

  createNetwork(network: CreateAffiliateNetworkRequest): Observable<ApiResponse<AffiliateNetwork>> {
    return this.api.post<ApiResponse<AffiliateNetwork>>('affiliate-networks', network);
  }

  updateNetwork(id: number, network: UpdateAffiliateNetworkRequest): Observable<ApiResponse<AffiliateNetwork>> {
    return this.api.put<ApiResponse<AffiliateNetwork>>(`affiliate-networks/update?id=${id}`, network);
  }

  deleteNetwork(id: number): Observable<ApiResponse<void>> {
    return this.api.delete<ApiResponse<void>>(`affiliate-networks/delete?id=${id}`);
  }

  getStatistics(): Observable<ApiResponse<AffiliateNetworkStatistics>> {
    return this.api.get<ApiResponse<AffiliateNetworkStatistics>>('affiliate-networks/statistics');
  }
}

