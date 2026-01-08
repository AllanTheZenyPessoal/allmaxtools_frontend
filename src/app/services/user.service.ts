import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../models/user.model';
import { environment } from '../../environments/environment';

interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
  phone?: string;
  role: string;
  company_id?: number;
  active: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

  /**
   * Get all users (filtered by company for company admins)
   */
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/user/list/`);
  }

  /**
   * Get user by ID
   */
  getUserById(id: string): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/user/read/${id}`);
  }

  /**
   * Create a new user
   */
  createUser(userData: CreateUserRequest): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/user/create/`, userData);
  }

  /**
   * Update an existing user
   */
  updateUser(id: string, userData: any): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/user/update/${id}`, userData);
  }

  /**
   * Delete a user
   */
  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/user/delete/${id}`);
  }

  /**
   * Toggle user active status
   */
  toggleUserStatus(id: string): Observable<User> {
    return this.http.patch<User>(`${this.apiUrl}/user/toggle-status/${id}`, {});
  }

  /**
   * Get companies (for SuperAdmin use)
   */
  getCompanies(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/companies/`);
  }
}
