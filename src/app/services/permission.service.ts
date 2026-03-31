import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Permission {
  id_permission: number;
  key: string;
  name: string;
  description: string;
  screen_id: number;
  active: boolean;
  created_at: string;
}

export interface CreatePermissionRequest {
  key: string;
  name: string;
  description: string;
  screen_id: number;
  active: boolean;
}

export interface CreatePermissionResponse {
  message: string;
  permission_id: number;
}

export interface UserPermissionsAssignRequest {
  permission_ids: number[];
}

export interface Screen {
  id_screen: number;
  name: string;
  description: string;
  route: string;
  active: boolean;
}

export interface CreateScreenRequest {
  name: string;
  description: string;
  route: string;
  active: boolean;
}

export interface CreateScreenResponse {
  message: string;
  screen_id: number;
}

@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  private apiUrl = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

  // Permissions
  listPermissions(screenId?: number): Observable<Permission[]> {
    let params = new HttpParams();
    if (screenId) params = params.set('screen_id', screenId.toString());
    return this.http.get<Permission[]>(`${this.apiUrl}/permissions/`, { params });
  }

  createPermission(data: CreatePermissionRequest): Observable<CreatePermissionResponse> {
    return this.http.post<CreatePermissionResponse>(`${this.apiUrl}/permissions/`, data);
  }

  getUserPermissions(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/user/${userId}/permissions`);
  }

  assignUserPermissions(userId: number, data: UserPermissionsAssignRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/users/${userId}/permissions/`, data);
  }

  // Screens
  listScreens(): Observable<Screen[]> {
    return this.http.get<Screen[]>(`${this.apiUrl}/screens/`);
  }

  createScreen(data: CreateScreenRequest): Observable<CreateScreenResponse> {
    return this.http.post<CreateScreenResponse>(`${this.apiUrl}/screens/`, data);
  }
}
