import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: any;
  pagination?: {
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
  timestamp?: string;
}

export type PaginatedResponse<T> = ApiResponse<T[]>;

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    });
  }

  get<T = ApiResponse<any>>(endpoint: string, params?: any): Observable<T> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        httpParams = httpParams.set(key, params[key]);
      });
    }
    return this.http.get<T>(`${this.apiUrl}/${endpoint}`, {
      headers: this.getHeaders(),
      params: httpParams,
    });
  }

  post<T = ApiResponse<any>>(endpoint: string, data: any): Observable<T> {
    return this.http.post<T>(`${this.apiUrl}/${endpoint}`, data, {
      headers: this.getHeaders(),
    });
  }

  put<T = ApiResponse<any>>(endpoint: string, data: any): Observable<T> {
    return this.http.put<T>(`${this.apiUrl}/${endpoint}`, data, {
      headers: this.getHeaders(),
    });
  }

  patch<T = ApiResponse<any>>(endpoint: string, data: any): Observable<T> {
    return this.http.patch<T>(`${this.apiUrl}/${endpoint}`, data, {
      headers: this.getHeaders(),
    });
  }

  delete<T = ApiResponse<any>>(endpoint: string): Observable<T> {
    return this.http.delete<T>(`${this.apiUrl}/${endpoint}`, {
      headers: this.getHeaders(),
    });
  }

  download(endpoint: string, params?: any): Observable<Blob> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        httpParams = httpParams.set(key, params[key]);
      });
    }
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      ...(token && { Authorization: `Bearer ${token}` }),
    });
    return this.http.get(`${this.apiUrl}/${endpoint}`, {
      headers,
      params: httpParams,
      responseType: 'blob'
    });
  }

  upload<T = ApiResponse<any>>(endpoint: string, formData: FormData): Observable<T> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      ...(token && { Authorization: `Bearer ${token}` }),
    });
    return this.http.post<T>(`${this.apiUrl}/${endpoint}`, formData, {
      headers,
    });
  }
}

