import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  Company,
  CompanyCreateRequest,
  CompanyUpdateRequest,
  CompanyUserAttachRequest,
  CompanyCreateResponse
} from '../models/company.model';

@Injectable({
  providedIn: 'root'
})
export class CompanyService {
  private apiUrl = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

  create(data: CompanyCreateRequest): Observable<Company> {
    return this.http.post<Company>(`${this.apiUrl}/company/save/`, data);
  }

  getById(id: number): Observable<Company> {
    return this.http.get<Company>(`${this.apiUrl}/company/${id}`);
  }

  list(): Observable<Company[]> {
    return this.http.get<Company[]>(`${this.apiUrl}/companies/`);
  }

  update(id: number, data: CompanyUpdateRequest): Observable<Company> {
    return this.http.put<Company>(`${this.apiUrl}/company/update/${id}`, data);
  }

  delete(id: number): Observable<Company> {
    return this.http.delete<Company>(`${this.apiUrl}/company/delete/${id}`);
  }

  attachUser(data: CompanyUserAttachRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/company/user_to_company/`, data);
  }

  detachUser(data: CompanyUserAttachRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/company/remove_user_from_company/`, data);
  }

  // Superadmin endpoint for creating company (simplified)
  createViaSuperadmin(data: CompanyUpdateRequest): Observable<CompanyCreateResponse> {
    return this.http.post<CompanyCreateResponse>(`${this.apiUrl}/companies/`, data);
  }
}
