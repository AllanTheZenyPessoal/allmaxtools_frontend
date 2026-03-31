import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { UserService, CreateUserRequest } from './user.service';
import { environment } from '../../environments/environment';

describe('UserService', () => {
  let service: UserService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        UserService
      ]
    });

    service = TestBed.inject(UserService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getUsers', () => {
    it('should send GET to /user/list/', () => {
      service.getUsers().subscribe(users => {
        expect(users.length).toBe(2);
        expect(users[0].id_user).toBe(1);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/user/list/`);
      expect(req.request.method).toBe('GET');
      req.flush([
        { id_user: 1, username: 'admin', email: 'admin@test.com', role: 'superadmin', company_id: null, active: true, created_at: '2025-01-01', updated_at: '2025-01-01', phone: null, token: null },
        { id_user: 2, username: 'user1', email: 'user@test.com', role: 'user', company_id: 1, active: true, created_at: '2025-01-01', updated_at: '2025-01-01', phone: null, token: null }
      ]);
    });
  });

  describe('getUserById', () => {
    it('should send GET to /user/read/{id}', () => {
      service.getUserById(5).subscribe(user => {
        expect(user.id_user).toBe(5);
        expect(user.username).toBe('testuser');
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/user/read/5`);
      expect(req.request.method).toBe('GET');
      req.flush({ id_user: 5, username: 'testuser', email: 'test@test.com', role: 'user', company_id: 1, active: true, created_at: '2025-01-01', updated_at: '2025-01-01', phone: null, token: null });
    });
  });

  describe('createUser', () => {
    it('should send POST to /user/create/ and return {message, user_id}', () => {
      const userData: CreateUserRequest = {
        username: 'newuser',
        email: 'new@test.com',
        password: 'pass123',
        role: 'user',
        active: true
      };

      service.createUser(userData).subscribe(response => {
        expect(response.message).toBe('User created successfully');
        expect(response.user_id).toBe(10);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/user/create/`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(userData);
      req.flush({ message: 'User created successfully', user_id: 10 });
    });
  });

  describe('updateUser', () => {
    it('should send PUT to /user/update/{id}', () => {
      const updateData = { username: 'updated' };

      service.updateUser(5, updateData).subscribe(user => {
        expect(user.username).toBe('updated');
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/user/update/5`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(updateData);
      req.flush({ id_user: 5, username: 'updated', email: 'test@test.com', role: 'user', company_id: 1, active: true, created_at: '2025-01-01', updated_at: '2025-01-02', phone: null, token: null });
    });
  });

  describe('deleteUser', () => {
    it('should send DELETE to /user/delete/{id} and return {message, deleted_user_id}', () => {
      service.deleteUser(5).subscribe(response => {
        expect(response.message).toBe('User deleted');
        expect(response.deleted_user_id).toBe(5);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/user/delete/5`);
      expect(req.request.method).toBe('DELETE');
      req.flush({ message: 'User deleted', deleted_user_id: 5 });
    });
  });

  describe('getCurrentUser', () => {
    it('should send GET to /me/', () => {
      service.getCurrentUser().subscribe(user => {
        expect(user.id_user).toBe(1);
        expect(user.role).toBe('superadmin');
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/me/`);
      expect(req.request.method).toBe('GET');
      req.flush({ id_user: 1, username: 'admin', email: 'admin@test.com', role: 'superadmin', company_id: null });
    });
  });

  describe('getMyPermissions', () => {
    it('should send GET to /me/permissions/', () => {
      service.getMyPermissions().subscribe(response => {
        expect(response.user_id).toBe(1);
        expect(response.permissions).toEqual('superadmin has all permissions');
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/me/permissions/`);
      expect(req.request.method).toBe('GET');
      req.flush({
        user_id: 1,
        username: 'admin',
        email: 'admin@test.com',
        role: 'superadmin',
        company_id: null,
        permissions: 'superadmin has all permissions',
        note: 'Superadmin has all permissions by default'
      });
    });
  });

  describe('error handling', () => {
    it('should propagate 404 error on getUserById', () => {
      service.getUserById(999).subscribe({
        next: () => fail('should have errored'),
        error: (error) => {
          expect(error.status).toBe(404);
        }
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/user/read/999`);
      req.flush({ detail: 'User not found' }, { status: 404, statusText: 'Not Found' });
    });
  });
});
