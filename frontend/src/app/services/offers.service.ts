import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService, ApiResponse, PaginatedResponse } from '../core/services/api.service';

export interface Offer {
  id: number;
  status: string;
  affiliate_network_id: number;
  affiliate_network_name: string;
  production_id: string;
  campaign_id: string;
  verticals_ids?: string;
  name: string;
  countries: string;
  description?: string;
  rules?: string;
  expiration_date?: string;
  type: string;
  payout: string;
  available_days?: string;
  auto_sup?: boolean;
  default_suppression_link?: string;
  suppression_file?: string;
  created_by?: string;
  last_updated_by?: string;
  created_date?: string;
  last_updated_date?: string;
}

export interface CreateOfferRequest {
  name: string;
  affiliate_network_id: number;
  production_id: string;
  campaign_id: string;
  countries: string;
  type: string;
  payout: string;
  status?: string;
  verticals_ids?: string;
  description?: string;
  rules?: string;
  expiration_date?: string;
  available_days?: string;
  auto_sup?: boolean;
  default_suppression_link?: string;
}

export interface UpdateOfferRequest {
  name?: string;
  status?: string;
  affiliate_network_id?: number;
  production_id?: string;
  campaign_id?: string;
  countries?: string;
  type?: string;
  payout?: string;
  verticals_ids?: string;
  description?: string;
  rules?: string;
  expiration_date?: string;
  available_days?: string;
  auto_sup?: boolean;
  default_suppression_link?: string;
}

@Injectable({
  providedIn: 'root'
})
export class OffersService {
  constructor(private api: ApiService) {}

  getOffers(
    page = 1,
    perPage = 20,
    search = '',
    status = '',
    networkId = ''
  ): Observable<PaginatedResponse<Offer>> {
    const params: any = { page, per_page: perPage };
    if (search) params.search = search;
    if (status) params.status = status;
    if (networkId) params.network_id = networkId;
    return this.api.get<PaginatedResponse<Offer>>('offers', params);
  }

  getOffer(id: number): Observable<ApiResponse<Offer>> {
    return this.api.get<ApiResponse<Offer>>(`offers/show?id=${id}`);
  }

  createOffer(offer: CreateOfferRequest): Observable<ApiResponse<Offer>> {
    return this.api.post<ApiResponse<Offer>>('offers', offer);
  }

  updateOffer(id: number, offer: UpdateOfferRequest): Observable<ApiResponse<Offer>> {
    return this.api.put<ApiResponse<Offer>>(`offers/update?id=${id}`, offer);
  }

  deleteOffer(id: number): Observable<ApiResponse<void>> {
    return this.api.delete<ApiResponse<void>>(`offers/delete?id=${id}`);
  }
}

