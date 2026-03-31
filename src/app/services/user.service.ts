import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserApi, CreateUserResponse, DeleteUserResponse, MeResponse, UserPermissionsResponse } from '../models/user.model';
import { environment } from '../../environments/environment';

export interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
  phone?: string;
  role: string;
  company_id?: number;
  active: boolean;
}

export interface UpdateUserRequest {
  username?: string;
  email?: string;
  phone?: string;
  role?: string;
  company_id?: number;
  active?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

  getUsers(): Observable<UserApi[]> {
    return this.http.get<UserApi[]>(`${this.apiUrl}/user/list/`);
  }

  getUserById(id: number): Observable<UserApi> {
    return this.http.get<UserApi>(`${this.apiUrl}/user/read/${id}`);
  }

  createUser(userData: CreateUserRequest): Observable<CreateUserResponse> {
    return this.http.post<CreateUserResponse>(`${this.apiUrl}/user/create/`, userData);
  }

  updateUser(id: number, userData: UpdateUserRequest): Observable<UserApi> {
    return this.http.put<UserApi>(`${this.apiUrl}/user/update/${id}`, userData);
  }

  deleteUser(id: number): Observable<DeleteUserResponse> {
    return this.http.delete<DeleteUserResponse>(`${this.apiUrl}/user/delete/${id}`);
  }

  getCurrentUser(): Observable<MeResponse> {
    return this.http.get<MeResponse>(`${this.apiUrl}/me/`);
  }

  getMyPermissions(): Observable<UserPermissionsResponse> {
    return this.http.get<UserPermissionsResponse>(`${this.apiUrl}/me/permissions/`);
  }
}
