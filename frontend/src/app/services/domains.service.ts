import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService, ApiResponse, PaginatedResponse } from '../core/services/api.service';
import {
  Domain,
  DNSRecord,
  DomainCategory,
  DomainBrand,
  Registrar,
  CreateDomainRequest,
  UpdateDomainRequest,
  CreateDNSRecordRequest,
  BatchDNSRecordRequest,
  DomainFilterParams
} from '../features/domains/models/domain.model';

@Injectable({
  providedIn: 'root'
})
export class DomainsService {
  constructor(private api: ApiService) {}

  // Domain CRUD
  getDomains(filters?: DomainFilterParams): Observable<PaginatedResponse<Domain>> {
    const params: any = {
      page: filters?.page || 1,
      per_page: filters?.per_page || 20
    };

    if (filters) {
      if (filters.search) params.search = filters.search;
      if (filters.status) params.status = filters.status;
      if (filters.type) params.type = filters.type;
      if (filters.registrar_id) params.registrar_id = filters.registrar_id;
      if (filters.category_id) params.category_id = filters.category_id;
      if (filters.brand_id) params.brand_id = filters.brand_id;
    }

    return this.api.get<PaginatedResponse<Domain>>('domains', params);
  }

  getDomain(id: number): Observable<ApiResponse<Domain>> {
    return this.api.get<ApiResponse<Domain>>(`domains/${id}`);
  }

  createDomain(domain: CreateDomainRequest): Observable<ApiResponse<Domain>> {
    return this.api.post<ApiResponse<Domain>>('domains', domain);
  }

  updateDomain(id: number, domain: UpdateDomainRequest): Observable<ApiResponse<Domain>> {
    return this.api.put<ApiResponse<Domain>>(`domains/${id}`, domain);
  }

  deleteDomain(id: number): Observable<ApiResponse<void>> {
    return this.api.delete<ApiResponse<void>>(`domains/${id}`);
  }

  bulkDeleteDomains(domainIds: number[]): Observable<ApiResponse<{ affected_count: number }>> {
    return this.api.post<ApiResponse<{ affected_count: number }>>('domains/bulk-delete', { domain_ids: domainIds });
  }

  // DNS Records Management
  getDNSRecords(domainId: number): Observable<ApiResponse<DNSRecord[]>> {
    return this.api.get<ApiResponse<DNSRecord[]>>(`domains/${domainId}/dns-records`);
  }

  createDNSRecord(record: CreateDNSRecordRequest): Observable<ApiResponse<DNSRecord>> {
    return this.api.post<ApiResponse<DNSRecord>>('dns-records', record);
  }

  updateDNSRecord(id: number, record: Partial<CreateDNSRecordRequest>): Observable<ApiResponse<DNSRecord>> {
    return this.api.put<ApiResponse<DNSRecord>>(`dns-records/${id}`, record);
  }

  deleteDNSRecord(id: number): Observable<ApiResponse<void>> {
    return this.api.delete<ApiResponse<void>>(`dns-records/${id}`);
  }

  batchCreateDNSRecords(batch: BatchDNSRecordRequest): Observable<ApiResponse<{ created_count: number }>> {
    return this.api.post<ApiResponse<{ created_count: number }>>('dns-records/batch', batch);
  }

  // Domain Categories
  getCategories(): Observable<ApiResponse<DomainCategory[]>> {
    return this.api.get<ApiResponse<DomainCategory[]>>('domain-categories');
  }

  getCategory(id: number): Observable<ApiResponse<DomainCategory>> {
    return this.api.get<ApiResponse<DomainCategory>>(`domain-categories/${id}`);
  }

  createCategory(category: Partial<DomainCategory>): Observable<ApiResponse<DomainCategory>> {
    return this.api.post<ApiResponse<DomainCategory>>('domain-categories', category);
  }

  updateCategory(id: number, category: Partial<DomainCategory>): Observable<ApiResponse<DomainCategory>> {
    return this.api.put<ApiResponse<DomainCategory>>(`domain-categories/${id}`, category);
  }

  deleteCategory(id: number): Observable<ApiResponse<void>> {
    return this.api.delete<ApiResponse<void>>(`domain-categories/${id}`);
  }

  // Domain Brands
  getBrands(): Observable<ApiResponse<DomainBrand[]>> {
    return this.api.get<ApiResponse<DomainBrand[]>>('domain-brands');
  }

  getBrand(id: number): Observable<ApiResponse<DomainBrand>> {
    return this.api.get<ApiResponse<DomainBrand>>(`domain-brands/${id}`);
  }

  createBrand(brand: Partial<DomainBrand>): Observable<ApiResponse<DomainBrand>> {
    return this.api.post<ApiResponse<DomainBrand>>('domain-brands', brand);
  }

  updateBrand(id: number, brand: Partial<DomainBrand>): Observable<ApiResponse<DomainBrand>> {
    return this.api.put<ApiResponse<DomainBrand>>(`domain-brands/${id}`, brand);
  }

  deleteBrand(id: number): Observable<ApiResponse<void>> {
    return this.api.delete<ApiResponse<void>>(`domain-brands/${id}`);
  }

  // Registrars
  getRegistrars(): Observable<ApiResponse<Registrar[]>> {
    return this.api.get<ApiResponse<Registrar[]>>('registrars');
  }

  getRegistrar(id: number): Observable<ApiResponse<Registrar>> {
    return this.api.get<ApiResponse<Registrar>>(`registrars/${id}`);
  }

  createRegistrar(registrar: Partial<Registrar>): Observable<ApiResponse<Registrar>> {
    return this.api.post<ApiResponse<Registrar>>('registrars', registrar);
  }

  updateRegistrar(id: number, registrar: Partial<Registrar>): Observable<ApiResponse<Registrar>> {
    return this.api.put<ApiResponse<Registrar>>(`registrars/${id}`, registrar);
  }

  deleteRegistrar(id: number): Observable<ApiResponse<void>> {
    return this.api.delete<ApiResponse<void>>(`registrars/${id}`);
  }

  // Utility Methods
  checkDomainAvailability(domainName: string): Observable<ApiResponse<{ available: boolean }>> {
    return this.api.get<ApiResponse<{ available: boolean }>>('domains/check-availability', { domain: domainName });
  }

  exportDomains(filters?: DomainFilterParams): Observable<Blob> {
    const params: any = {};
    if (filters) {
      if (filters.search) params.search = filters.search;
      if (filters.status) params.status = filters.status;
      if (filters.type) params.type = filters.type;
      if (filters.registrar_id) params.registrar_id = filters.registrar_id;
      if (filters.category_id) params.category_id = filters.category_id;
      if (filters.brand_id) params.brand_id = filters.brand_id;
    }

    return this.api.download('domains/export', params);
  }

  syncDNSRecords(domainId: number): Observable<ApiResponse<{ synced_count: number }>> {
    return this.api.post<ApiResponse<{ synced_count: number }>>(`domains/${domainId}/sync-dns`, {});
  }
}
