import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../core/services/api.service';
import { Role, RoleListResponse } from '../features/roles/models/role.model';

@Injectable({
  providedIn: 'root'
})
export class RolesService {

  constructor(private api: ApiService) { }

  getRoles(params?: any): Observable<RoleListResponse> {
    return this.api.get<RoleListResponse>('/roles', params);
  }

  getRole(id: number): Observable<{ data: Role }> {
    return this.api.get<{ data: Role }>(`/roles/${id}`);
  }

  createRole(role: Partial<Role>): Observable<{ data: Role; message: string }> {
    return this.api.post<{ data: Role; message: string }>('/roles', role);
  }

  updateRole(id: number, role: Partial<Role>): Observable<{ data: Role; message: string }> {
    return this.api.put<{ data: Role; message: string }>(`/roles/${id}`, role);
  }

  deleteRole(id: number): Observable<{ message: string }> {
    return this.api.delete<{ message: string }>(`/roles/${id}`);
  }

  assignRoleToUser(userId: number, roleId: number): Observable<{ message: string }> {
    return this.api.post<{ message: string }>('/roles/assign', { user_id: userId, role_id: roleId });
  }

  getUsersByRole(roleId: number): Observable<{ data: any[] }> {
    return this.api.get<{ data: any[] }>(`/roles/${roleId}/users`);
  }
}
