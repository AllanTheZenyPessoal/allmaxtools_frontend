import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { UserRole } from '../models/user.model';

export interface LoginRequest {
  // accept either 'login' (legacy) or 'email' depending on the component
  login?: string;
  email?: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  phone?: string;
}

export interface AuthResponse {
  user?: any;
  token?: string;
  access_token?: string;
  token_type?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = environment.apiUrl || 'http://localhost:8000';
  private tokenKey = 'access_token';
  private userKey = 'user_data';

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.hasToken());
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  private currentUserSubject = new BehaviorSubject<any>(this.getCurrentUser());
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    // Se skipAuthentication estiver ativo, criar usuário mock automaticamente
    if (environment.skipAuthentication) {
      this.setupMockAuth();
    }
  }

  /**
   * Configurar autenticação mock para desenvolvimento
   */
  private setupMockAuth(): void {
    const mockUser = {
      id: 1,
      email: 'dev@localhost',
      username: 'developer',
      role: 'PARTNER', // Role PARTNER para testar rotas de parceiro
      companyId: '1',
      isActive: true
    };
    
    const mockToken = environment.permanentBearerToken || 'mock-dev-token';
    
    this.setToken(mockToken);
    this.setUser(mockUser);
    this.currentUserSubject.next(mockUser);
    this.isAuthenticatedSubject.next(true);
    
    console.log('🔓 Modo desenvolvimento: Autenticação desabilitada');
    console.log('👤 Usuário mock ativo (PARTNER):', mockUser);
    console.log('💡 Para testar como SUPER_ADMIN, altere o role no auth.service.ts');
  }

  login(credentials: LoginRequest): Observable<any> {
    // O backend espera JSON com email e password
    const loginData = {
      email: credentials.email || credentials.login || '',
      password: credentials.password
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    return this.http.post<AuthResponse>(`${this.apiUrl}/user/login/`, loginData, { headers })
      .pipe(
        tap(response => {
          const token = (response as any).access_token || (response as any).token || '';
          if (token) {
            this.setToken(token);
            
            // Usar informações do usuário retornadas pelo backend se disponíveis
            if ((response as any).user) {
              const backendUser = (response as any).user;
              const user = {
                id: backendUser.id_user,
                email: backendUser.email,
                username: backendUser.username,
                role: backendUser.role,
                companyId: backendUser.company_id
              };
              this.setUser(user);
              this.currentUserSubject.next(user);
            } else {
              // Fallback: decodificar o token para obter informações do usuário
              const userInfo = this.decodeToken(token);
              if (userInfo) {
                const user = {
                  id: userInfo.id_user,
                  email: userInfo.sub || userInfo.email,
                  username: userInfo.username,
                  role: userInfo.role,
                  companyId: userInfo.company_id
                };
                this.setUser(user);
                this.currentUserSubject.next(user);
              }
            }
          }
          this.isAuthenticatedSubject.next(!!token);
        })
      );
  }

  register(userData: RegisterRequest): Observable<any> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/register/`, userData)
      .pipe(
        tap(response => {
          const token = (response as any).access_token || (response as any).token || '';
          if (token) this.setToken(token);
          if ((response as any).user) {
            this.setUser((response as any).user);
            this.currentUserSubject.next((response as any).user);
          }
          this.isAuthenticatedSubject.next(!!token);
        })
      );
  }

  registerCompany(userData: any): Observable<any> {
    // Map company registration to register endpoint if backend expects same shape
    const payload: RegisterRequest = {
      username: userData.companyName || userData.username || 'company',
      email: userData.email,
      password: userData.password,
      phone: userData.phone
    };
    return this.register(payload);
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.isAuthenticatedSubject.next(false);
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  private setToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

  private setUser(user: any): void {
    localStorage.setItem(this.userKey, JSON.stringify(user));
  }

  getCurrentUser(): any {
    const userData = localStorage.getItem(this.userKey);
    return userData ? JSON.parse(userData) : null;
  }

  isLoggedIn(): boolean {
    return this.hasToken();
  }

  private hasToken(): boolean {
    const token = this.getToken();
    return token !== null && token !== '';
  }

  getAuthHeaders(): HttpHeaders {
    const token = this.getToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  /**
   * Decodifica um token JWT para extrair o payload
   */
  private decodeToken(token: string): any {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error('Erro ao decodificar token:', error);
      return null;
    }
  }

  /**
   * Verifica se o token ainda é válido (não expirou)
   */
  isTokenValid(): boolean {
    const token = this.getToken();
    if (!token) return false;

    try {
      const payload = this.decodeToken(token);
      if (!payload || !payload.exp) return false;

      const currentTime = Math.floor(Date.now() / 1000);
      return payload.exp > currentTime;
    } catch {
      return false;
    }
  }

  /**
   * Verifica se o usuário atual é Super Admin
   */
  isSuperAdmin(): boolean {
    const user = this.getCurrentUser();
    return user && user.role === UserRole.SUPER_ADMIN;
  }

  /**
   * Verifica se o usuário atual é Admin
   */
  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return user && user.role === UserRole.ADMIN;
  }

  /**
   * Verifica se o usuário pode gerenciar outros usuários
   * (Admin ou Super Admin)
   */
  canManageUsers(): boolean {
    const user = this.getCurrentUser();
    return user && (user.role === UserRole.SUPER_ADMIN || user.role === UserRole.ADMIN);
  }

  /**
   * Verifica se o usuário é Partner (Company Admin)
   */
  isPartner(): boolean {
    const user = this.getCurrentUser();
    return user && user.role === UserRole.PARTNER;
  }

  /**
   * Retorna o ID da empresa do usuário atual
   */
  getUserCompanyId(): string | null | undefined {
    const user = this.getCurrentUser();
    return user?.companyId;
  }

  /**
   * Retorna o ID do usuário atual
   */
  getUserId(): string | number | null {
    const user = this.getCurrentUser();
    return user?.id;
  }

  /**
   * Retorna o nome de usuário do usuário atual
   */
  getUsername(): string | null {
    const user = this.getCurrentUser();
    return user?.username;
  }

  /**
   * Retorna o email do usuário atual
   */
  getUserEmail(): string | null {
    const user = this.getCurrentUser();
    return user?.email;
  }

  /**
   * Retorna o role do usuário atual
   */
  getUserRole(): UserRole | string | null {
    const user = this.getCurrentUser();
    return user?.role;
  }
}
