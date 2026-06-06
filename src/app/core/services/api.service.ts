import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AgGridRequest, AgGridResponse } from '../models/ag-grid.model';
import { ConfigService } from './config.service';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly configService = inject(ConfigService);
  private get baseUrl() {
    return this.configService.apiUrl;
  }

  // AG Grid server-side query
  query<T>(endpoint: string, request: AgGridRequest) {
    return this.http.post<AgGridResponse<T>>(`${this.baseUrl}/${endpoint}/query`, request);
  }

  get<T>(endpoint: string, id?: number) {
    const url = id ? `${this.baseUrl}/${endpoint}/${id}` : `${this.baseUrl}/${endpoint}`;
    return this.http.get<T>(url);
  }

  post<T>(endpoint: string, body: unknown) {
    return this.http.post<T>(`${this.baseUrl}/${endpoint}`, body);
  }

  put<T>(endpoint: string, id: number | string, body: unknown) {
    return this.http.put<T>(`${this.baseUrl}/${endpoint}/${id}`, body);
  }

  delete(endpoint: string, id: number) {
    return this.http.delete(`${this.baseUrl}/${endpoint}/${id}`);
  }

  restore(endpoint: string, id: number) {
    return this.http.post(`${this.baseUrl}/${endpoint}/${id}/restore`, {});
  }

  getSummary<T>(endpoint: string) {
    return this.http.get<T[]>(`${this.baseUrl}/${endpoint}/summary`);
  }
}
