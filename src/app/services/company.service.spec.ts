import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CompanyService } from './company.service';
import { environment } from '../../environments/environment';
import { CompanyCreateRequest, CompanyUpdateRequest, CompanyUserAttachRequest } from '../models/company.model';

describe('CompanyService', () => {
  let service: CompanyService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        CompanyService
      ]
    });

    service = TestBed.inject(CompanyService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('create', () => {
    it('should send POST to /company/save/', () => {
      const body: CompanyCreateRequest = {
        CompanyBase: {
          razao_social: 'Test Company',
          nome_fantasia: 'Test',
          cnpj: '12345678000100',
          email: 'company@test.com',
          phone: '1199999',
          id_address: null,
          active: true
        },
        AddressBase: {
          cep: '01001000',
          city: 'São Paulo',
          estate: 'SP',
          adress: 'Rua Test',
          number: 100,
          neighborhood: 'Centro',
          complement: ''
        }
      };

      service.create(body).subscribe(company => {
        expect(company.razao_social).toBe('Test Company');
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/company/save/`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body.CompanyBase.cnpj).toBe('12345678000100');
      req.flush({ id_company: 1, razao_social: 'Test Company', nome_fantasia: 'Test', cnpj: '12345678000100', email: 'company@test.com', phone: '1199999', id_address: null, active: true, created_at: '2025-01-01', updated_at: '2025-01-01' });
    });
  });

  describe('getById', () => {
    it('should send GET to /company/{id}', () => {
      service.getById(3).subscribe(company => {
        expect(company.id_company).toBe(3);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/company/3`);
      expect(req.request.method).toBe('GET');
      req.flush({ id_company: 3, razao_social: 'ABC Corp', nome_fantasia: 'ABC', cnpj: '111', email: 'a@a.com', phone: '1', id_address: null, active: true, created_at: '2025-01-01', updated_at: '2025-01-01' });
    });
  });

  describe('list', () => {
    it('should send GET to /companies/', () => {
      service.list().subscribe(companies => {
        expect(companies.length).toBe(2);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/companies/`);
      expect(req.request.method).toBe('GET');
      req.flush([
        { id_company: 1, razao_social: 'A', nome_fantasia: 'A', cnpj: '1', email: 'a@a.com', phone: '1', id_address: null, active: true, created_at: '2025-01-01', updated_at: '2025-01-01' },
        { id_company: 2, razao_social: 'B', nome_fantasia: 'B', cnpj: '2', email: 'b@b.com', phone: '2', id_address: null, active: true, created_at: '2025-01-01', updated_at: '2025-01-01' }
      ]);
    });
  });

  describe('update', () => {
    it('should send PUT to /company/update/{id}', () => {
      const body = { razao_social: 'Updated Company' };

      service.update(3, body).subscribe(company => {
        expect(company.razao_social).toBe('Updated Company');
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/company/update/3`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body.razao_social).toBe('Updated Company');
      req.flush({ id_company: 3, razao_social: 'Updated Company', nome_fantasia: 'UC', cnpj: '111', email: 'a@a.com', phone: '1', id_address: null, active: true, created_at: '2025-01-01', updated_at: '2025-01-01' });
    });
  });

  describe('delete', () => {
    it('should send DELETE to /company/delete/{id}', () => {
      service.delete(3).subscribe(response => {
        expect(response).toBeTruthy();
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/company/delete/3`);
      expect(req.request.method).toBe('DELETE');
      req.flush({ id_company: 3, razao_social: 'Del', nome_fantasia: 'Del', cnpj: '111', email: 'a@a.com', phone: '1', id_address: null, active: false, created_at: '2025-01-01', updated_at: '2025-01-01' });
    });
  });

  describe('attachUser', () => {
    it('should send POST to /company/user_to_company/', () => {
      const body: CompanyUserAttachRequest = {
        id_user: 10,
        id_company: 3
      };

      service.attachUser(body).subscribe(response => {
        expect(response).toBeTruthy();
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/company/user_to_company/`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body.id_user).toBe(10);
      expect(req.request.body.id_company).toBe(3);
      req.flush({ message: 'User attached' });
    });
  });

  describe('createViaSuperadmin', () => {
    it('should send POST to /companies/', () => {
      const body: CompanyUpdateRequest = { razao_social: 'New Company' };

      service.createViaSuperadmin(body).subscribe(response => {
        expect(response.message).toBe('Company created');
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/companies/`);
      expect(req.request.method).toBe('POST');
      req.flush({ message: 'Company created', company_id: 5 });
    });
  });

  describe('error handling', () => {
    it('should propagate 404 error on getById', () => {
      service.getById(999).subscribe({
        next: () => fail('should have errored'),
        error: (error) => {
          expect(error.status).toBe(404);
        }
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/company/999`);
      req.flush({ detail: 'Not found' }, { status: 404, statusText: 'Not Found' });
    });
  });
});
