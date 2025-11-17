import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService, ApiResponse, PaginatedResponse } from '../core/services/api.service';

export interface User {
  id: number;
  production_id?: number;
  master_access: string;
  super_user: boolean;
  status: string;
  first_name: string;
  last_name: string;
  email: string;
  avatar_name: string;
  avatar_url?: string;
  created?: string;
  updated?: string;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  status?: string;
  master_access?: string;
  super_user?: boolean;
  production_id?: number;
  avatar?: File;
}

export interface UpdateUserRequest {
  first_name?: string;
  last_name?: string;
  email?: string;
  status?: string;
  master_access?: string;
  super_user?: boolean;
  production_id?: number;
  password?: string;
  avatar?: File;
}

export interface BulkActionRequest {
  user_ids: number[];
  action: 'activate' | 'inactivate' | 'delete';
}

export interface FilterParams {
  status?: string;
  master_access?: string;
  super_user?: boolean;
  production_id?: number;
  search?: string;
  page?: number;
  per_page?: number;
}

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  constructor(private api: ApiService) {}

  getUsers(page = 1, perPage = 20, search = ''): Observable<PaginatedResponse<User>> {
    const params: any = { page, per_page: perPage };
    if (search) {
      params.search = search;
    }
    return this.api.get<PaginatedResponse<User>>('users', params);
  }

  getUsersWithFilters(filters: FilterParams): Observable<PaginatedResponse<User>> {
    const params: any = {
      page: filters.page || 1,
      per_page: filters.per_page || 20
    };

    if (filters.search) params.search = filters.search;
    if (filters.status) params.status = filters.status;
    if (filters.master_access) params.master_access = filters.master_access;
    if (filters.super_user !== undefined) params.super_user = filters.super_user;
    if (filters.production_id) params.production_id = filters.production_id;

    return this.api.get<PaginatedResponse<User>>('users', params);
  }

  getUser(id: number): Observable<ApiResponse<User>> {
    return this.api.get<ApiResponse<User>>(`users/show?id=${id}`);
  }

  createUser(user: CreateUserRequest): Observable<ApiResponse<User>> {
    return this.api.post<ApiResponse<User>>('users', user);
  }

  updateUser(id: number, user: UpdateUserRequest): Observable<ApiResponse<User>> {
    return this.api.put<ApiResponse<User>>(`users/update?id=${id}`, user);
  }

  deleteUser(id: number): Observable<ApiResponse<void>> {
    return this.api.delete<ApiResponse<void>>(`users/delete?id=${id}`);
  }

  bulkActivate(userIds: number[]): Observable<ApiResponse<{ affected_count: number }>> {
    return this.api.post<ApiResponse<{ affected_count: number }>>('users/bulk-activate', { user_ids: userIds });
  }

  bulkInactivate(userIds: number[]): Observable<ApiResponse<{ affected_count: number }>> {
    return this.api.post<ApiResponse<{ affected_count: number }>>('users/bulk-inactivate', { user_ids: userIds });
  }

  bulkDelete(userIds: number[]): Observable<ApiResponse<{ affected_count: number }>> {
    return this.api.post<ApiResponse<{ affected_count: number }>>('users/bulk-delete', { user_ids: userIds });
  }

  exportUsers(filters?: FilterParams): Observable<Blob> {
    const params: any = {};
    if (filters) {
      if (filters.search) params.search = filters.search;
      if (filters.status) params.status = filters.status;
      if (filters.master_access) params.master_access = filters.master_access;
      if (filters.super_user !== undefined) params.super_user = filters.super_user;
      if (filters.production_id) params.production_id = filters.production_id;
    }

    return this.api.download('users/export', params);
  }

  uploadAvatar(userId: number, file: File): Observable<ApiResponse<{ avatar_url: string }>> {
    const formData = new FormData();
    formData.append('avatar', file);
    return this.api.upload<ApiResponse<{ avatar_url: string }>>(`users/${userId}/avatar`, formData);
  }
}
