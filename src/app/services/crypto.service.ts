import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface CryptoPlayRequest {
  interval_seconds: number;
}

export interface CryptoPlayResponse {
  status: string;
  interval_seconds: number;
  started_at: string;
}

export interface CryptoStopResponse {
  status: string;
}

export interface CryptoStatusResponse {
  status: string;
  interval_seconds?: number;
  started_at?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CryptoService {
  private apiUrl = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

  play(data: CryptoPlayRequest): Observable<CryptoPlayResponse> {
    return this.http.post<CryptoPlayResponse>(`${this.apiUrl}/crypto/play`, data);
  }

  stop(): Observable<CryptoStopResponse> {
    return this.http.post<CryptoStopResponse>(`${this.apiUrl}/crypto/stop`, {});
  }

  getStatus(): Observable<CryptoStatusResponse> {
    return this.http.get<CryptoStatusResponse>(`${this.apiUrl}/crypto/status`);
  }
}
