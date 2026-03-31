import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { BusinessPartnerFull, BusinessPartnerCreateRequest } from '../models/business-partner.model';

@Injectable({
  providedIn: 'root'
})
export class BusinessPartnerService {
  private apiUrl = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

  create(data: BusinessPartnerCreateRequest): Observable<BusinessPartnerFull> {
    return this.http.post<BusinessPartnerFull>(`${this.apiUrl}/businnespartner/create/`, data);
  }

  getById(id: number): Observable<BusinessPartnerFull> {
    return this.http.get<BusinessPartnerFull>(`${this.apiUrl}/businnespartner/read/${id}`);
  }

  update(id: number, data: BusinessPartnerCreateRequest): Observable<BusinessPartnerFull> {
    return this.http.put<BusinessPartnerFull>(`${this.apiUrl}/businnespartner/update/${id}`, data);
  }

  delete(id: number): Observable<BusinessPartnerFull> {
    return this.http.delete<BusinessPartnerFull>(`${this.apiUrl}/businnespartner/delete/${id}`);
  }

  list(companyId: number): Observable<BusinessPartnerFull[]> {
    return this.http.get<BusinessPartnerFull[]>(`${this.apiUrl}/businnespartner/list/${companyId}`);
  }
}
