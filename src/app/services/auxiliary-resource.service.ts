import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface AuxiliaryResource {
  [key: string]: any;
  name: string;
  code: string;
  id_company: number;
  IdSynchronizationStatus: number | null;
  created_at: string;
  updated_at: string;
}

export interface AuxiliaryResourceRequest {
  name: string;
  code: string;
  id_company: number;
}

export type ResourceType = 'branch' | 'freight' | 'paymentmethod' | 'paymentterm' | 'utilization';

@Injectable({
  providedIn: 'root'
})
export class AuxiliaryResourceService {
  private apiUrl = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

  getById(type: ResourceType, id: number): Observable<AuxiliaryResource> {
    return this.http.get<AuxiliaryResource>(`${this.apiUrl}/${type}/read/${id}`);
  }

  listByCompany(type: ResourceType, companyId: number): Observable<AuxiliaryResource[]> {
    return this.http.get<AuxiliaryResource[]>(`${this.apiUrl}/${type}/list/${companyId}`);
  }

  create(type: ResourceType, data: AuxiliaryResourceRequest): Observable<AuxiliaryResource> {
    return this.http.post<AuxiliaryResource>(`${this.apiUrl}/${type}/create/`, data);
  }

  update(type: ResourceType, id: number, data: AuxiliaryResourceRequest): Observable<AuxiliaryResource> {
    return this.http.put<AuxiliaryResource>(`${this.apiUrl}/${type}/update/${id}`, data);
  }

  delete(type: ResourceType, id: number): Observable<AuxiliaryResource> {
    return this.http.delete<AuxiliaryResource>(`${this.apiUrl}/${type}/delete/${id}`);
  }
}
