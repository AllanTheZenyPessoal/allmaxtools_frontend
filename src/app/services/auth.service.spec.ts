import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { AuthService, LoginRequest, RegisterRequest } from './auth.service';
import { environment } from '../../environments/environment';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(() => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        AuthService,
        { provide: Router, useValue: routerSpy }
      ]
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);

    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('login', () => {
    it('should send POST to /auth/login/ with email and password', () => {
      const credentials: LoginRequest = { email: 'test@example.com', password: 'pass123' };

      service.login(credentials).subscribe();

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/login/`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(credentials);
      expect(req.request.headers.get('Content-Type')).toBe('application/json');

      req.flush({ access_token: 'tok123', token_type: 'bearer' });
    });

    it('should store token on successful login', () => {
      const credentials: LoginRequest = { email: 'test@example.com', password: 'pass123' };

      service.login(credentials).subscribe();

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/login/`);
      req.flush({
        access_token: 'tok123',
        token_type: 'bearer',
        user: { id_user: 1, username: 'test', email: 'test@example.com', role: 'user', company_id: 1 }
      });

      expect(localStorage.getItem('access_token')).toBe('tok123');
    });

    it('should store user info when response includes user', () => {
      const credentials: LoginRequest = { email: 'test@example.com', password: 'pass123' };

      service.login(credentials).subscribe();

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/login/`);
      req.flush({
        access_token: 'tok123',
        token_type: 'bearer',
        user: {
          id_user: 5,
          username: 'testuser',
          email: 'test@example.com',
          role: 'admin',
          company_id: 2
        }
      });

      const storedUser = JSON.parse(localStorage.getItem('user_data') || '{}');
      expect(storedUser.id).toBe(5);
      expect(storedUser.email).toBe('test@example.com');
      expect(storedUser.companyId).toBe(2);
    });

    it('should set isAuthenticated to true on successful login', () => {
      const credentials: LoginRequest = { email: 'test@example.com', password: 'pass123' };

      service.login(credentials).subscribe();

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/login/`);
      req.flush({ access_token: 'tok123', token_type: 'bearer' });

      expect(service.isLoggedIn()).toBeTrue();
    });
  });

  describe('register', () => {
    it('should send POST to /auth/register/ with user data', () => {
      const userData: RegisterRequest = {
        username: 'newuser',
        email: 'new@example.com',
        password: 'pass123'
      };

      service.register(userData).subscribe();

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/register/`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(userData);

      req.flush({ message: 'User created successfully', user_id: 10 });
    });

    it('should return { message, user_id } without storing token', () => {
      const userData: RegisterRequest = {
        username: 'newuser',
        email: 'new@example.com',
        password: 'pass123'
      };

      service.register(userData).subscribe(response => {
        expect(response.message).toBe('User created successfully');
        expect(response.user_id).toBe(10);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/register/`);
      req.flush({ message: 'User created successfully', user_id: 10 });

      expect(localStorage.getItem('access_token')).toBeNull();
    });
  });

  describe('logout', () => {
    it('should clear token and user from localStorage', () => {
      localStorage.setItem('access_token', 'tok123');
      localStorage.setItem('user_data', '{"id":1}');

      service.logout();

      expect(localStorage.getItem('access_token')).toBeNull();
      expect(localStorage.getItem('user_data')).toBeNull();
    });

    it('should set isAuthenticated to false', () => {
      localStorage.setItem('access_token', 'tok123');
      service.logout();
      expect(service.isLoggedIn()).toBeFalse();
    });
  });
});
