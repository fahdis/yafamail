import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService, ApiResponse, PaginatedResponse } from '../core/services/api.service';

export interface DataList {
  id: number;
  status: string;
  data_provider_id: number;
  data_provider_name: string;
  name: string;
  table_name: string;
  table_schema: string;
  isp_id: number;
  isp_name: string;
  total_count?: number;
  encrypt_emails: string;
  created_by?: string;
  last_updated_by?: string;
  created_date?: string;
  last_updated_date?: string;
}

export interface DataProvider {
  id: number;
  name: string;
  status: string;
}

export interface CreateDataListRequest {
  name: string;
  data_provider_id: number;
  isp_id: number;
  table_name: string;
  table_schema: string;
  status?: string;
  total_count?: number;
  encrypt_emails?: string;
}

export interface UpdateDataListRequest {
  name?: string;
  data_provider_id?: number;
  isp_id?: number;
  table_name?: string;
  table_schema?: string;
  status?: string;
  total_count?: number;
  encrypt_emails?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DataListsService {
  constructor(private api: ApiService) {}

  getDataLists(
    page = 1,
    perPage = 20,
    search = '',
    status = '',
    providerId = ''
  ): Observable<PaginatedResponse<DataList>> {
    const params: any = { page, per_page: perPage };
    if (search) params.search = search;
    if (status) params.status = status;
    if (providerId) params.provider_id = providerId;
    return this.api.get<PaginatedResponse<DataList>>('data-lists', params);
  }

  getDataList(id: number): Observable<ApiResponse<DataList>> {
    return this.api.get<ApiResponse<DataList>>(`data-lists/show?id=${id}`);
  }

  createDataList(list: CreateDataListRequest): Observable<ApiResponse<DataList>> {
    return this.api.post<ApiResponse<DataList>>('data-lists', list);
  }

  updateDataList(id: number, list: UpdateDataListRequest): Observable<ApiResponse<DataList>> {
    return this.api.put<ApiResponse<DataList>>(`data-lists/update?id=${id}`, list);
  }

  deleteDataList(id: number): Observable<ApiResponse<void>> {
    return this.api.delete<ApiResponse<void>>(`data-lists/delete?id=${id}`);
  }

  getProviders(): Observable<ApiResponse<DataProvider[]>> {
    return this.api.get<ApiResponse<DataProvider[]>>('data-lists/providers');
  }
}

