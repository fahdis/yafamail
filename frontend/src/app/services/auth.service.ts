import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiService, ApiResponse } from '../core/services/api.service';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface User {
  id: number;
  production_id?: number;
  master_access: string;
  status: string;
  first_name: string;
  last_name: string;
  email: string;
  avatar_name: string;
  created?: string;
  updated?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  constructor(private api: ApiService) {}

  login(credentials: LoginRequest): Observable<ApiResponse<LoginResponse>> {
    return this.api.post<ApiResponse<LoginResponse>>('auth/login', credentials).pipe(
      tap(response => {
        if (response.success && response.data?.token) {
          localStorage.setItem('token', response.data.token);
          localStorage.setItem('user', JSON.stringify(response.data.user));
        }
      })
    );
  }

  logout(): Observable<ApiResponse<void>> {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return this.api.post<ApiResponse<void>>('auth/logout', {});
  }

  getCurrentUser(): Observable<ApiResponse<{ user: User }>> {
    return this.api.get<ApiResponse<{ user: User }>>('auth/me');
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }

  getStoredUser(): User | null {
    const userStr = localStorage.getItem('user');
    return userStr ? (JSON.parse(userStr) as User) : null;
  }

  register(userData: {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
  }): Observable<ApiResponse<{ user: User; message: string }>> {
    return this.api.post<ApiResponse<{ user: User; message: string }>>('auth/register', userData);
  }

  forgotPassword(email: string): Observable<ApiResponse<{ message: string }>> {
    return this.api.post<ApiResponse<{ message: string }>>('auth/forgot-password', { email });
  }

  verifyResetToken(token: string): Observable<ApiResponse<{ valid: boolean }>> {
    return this.api.post<ApiResponse<{ valid: boolean }>>('auth/verify-reset-token', { token });
  }

  resetPassword(token: string, password: string): Observable<ApiResponse<{ message: string }>> {
    return this.api.post<ApiResponse<{ message: string }>>('auth/reset-password', { token, password });
  }

  verifyEmail(token: string): Observable<ApiResponse<{ message: string }>> {
    return this.api.post<ApiResponse<{ message: string }>>('auth/verify-email', { token });
  }
}
