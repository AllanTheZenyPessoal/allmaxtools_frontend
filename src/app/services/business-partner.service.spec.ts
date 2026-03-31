import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { BusinessPartnerService } from './business-partner.service';
import { environment } from '../../environments/environment';
import { BusinessPartnerCreateRequest } from '../models/business-partner.model';

describe('BusinessPartnerService', () => {
  let service: BusinessPartnerService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        BusinessPartnerService
      ]
    });

    service = TestBed.inject(BusinessPartnerService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('create', () => {
    it('should send POST to /businnespartner/create/', () => {
      const body: BusinessPartnerCreateRequest = {
        razao_social: 'Razao Test',
        nome_fantasia: 'Fantasia Test',
        cnpj: '12345678000100',
        inscricao_estadual: '123456',
        email: 'bp@test.com',
        phone: '11999999999',
        id_company: 1
      };

      service.create(body).subscribe(response => {
        expect(response.razao_social).toBe('Razao Test');
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/businnespartner/create/`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body.cnpj).toBe('12345678000100');
      expect(req.request.body.id_company).toBe(1);
      req.flush({ IdBusinessPartner: 1, razao_social: 'Razao Test', nome_fantasia: 'Fantasia Test', cnpj: '12345678000100', email: 'bp@test.com', phone: '11999999999', id_company: 1, created_at: '2025-01-01', updated_at: '2025-01-01', id_address: null, IdSynchronizationStatus: null, inscricao_estadual: '123456', inscricao_municipal: null, cnae: null, suframa: null, regime_especial: null, sugestao_limite_credito: null, observation: null });
    });
  });

  describe('getById', () => {
    it('should send GET to /businnespartner/read/{id}', () => {
      service.getById(5).subscribe(bp => {
        expect(bp.IdBusinessPartner).toBe(5);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/businnespartner/read/5`);
      expect(req.request.method).toBe('GET');
      req.flush({ IdBusinessPartner: 5, razao_social: 'Test', nome_fantasia: 'Test', cnpj: '123', email: 'a@b.com', phone: '1', id_company: null, id_address: null, IdSynchronizationStatus: null, created_at: '2025-01-01', updated_at: '2025-01-01', inscricao_estadual: null, inscricao_municipal: null, cnae: null, suframa: null, regime_especial: null, sugestao_limite_credito: null, observation: null });
    });
  });

  describe('update', () => {
    it('should send PUT to /businnespartner/update/{id}', () => {
      const body: BusinessPartnerCreateRequest = {
        razao_social: 'Updated',
        nome_fantasia: 'Test',
        cnpj: '123',
        email: 'a@b.com',
        phone: '1',
        id_company: 1
      };

      service.update(5, body).subscribe(response => {
        expect(response.razao_social).toBe('Updated');
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/businnespartner/update/5`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body.razao_social).toBe('Updated');
      req.flush({ IdBusinessPartner: 5, razao_social: 'Updated', nome_fantasia: 'Test', cnpj: '123', email: 'a@b.com', phone: '1', id_company: 1, id_address: null, IdSynchronizationStatus: null, created_at: '2025-01-01', updated_at: '2025-01-01', inscricao_estadual: null, inscricao_municipal: null, cnae: null, suframa: null, regime_especial: null, sugestao_limite_credito: null, observation: null });
    });
  });

  describe('delete', () => {
    it('should send DELETE to /businnespartner/delete/{id}', () => {
      service.delete(5).subscribe(response => {
        expect(response).toBeTruthy();
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/businnespartner/delete/5`);
      expect(req.request.method).toBe('DELETE');
      req.flush({ IdBusinessPartner: 5, razao_social: 'Del', nome_fantasia: 'Del', cnpj: '1', email: 'a@a.com', phone: '1', id_company: null, id_address: null, IdSynchronizationStatus: null, created_at: '2025-01-01', updated_at: '2025-01-01', inscricao_estadual: null, inscricao_municipal: null, cnae: null, suframa: null, regime_especial: null, sugestao_limite_credito: null, observation: null });
    });
  });

  describe('list', () => {
    it('should send GET to /businnespartner/list/{companyId}', () => {
      service.list(2).subscribe(bps => {
        expect(bps.length).toBe(2);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/businnespartner/list/2`);
      expect(req.request.method).toBe('GET');
      req.flush([
        { IdBusinessPartner: 1, razao_social: 'A', nome_fantasia: 'A', cnpj: '1', email: 'a@a.com', phone: '1', id_company: 2, id_address: null, IdSynchronizationStatus: null, created_at: '2025-01-01', updated_at: '2025-01-01', inscricao_estadual: null, inscricao_municipal: null, cnae: null, suframa: null, regime_especial: null, sugestao_limite_credito: null, observation: null },
        { IdBusinessPartner: 2, razao_social: 'B', nome_fantasia: 'B', cnpj: '2', email: 'b@b.com', phone: '2', id_company: 2, id_address: null, IdSynchronizationStatus: null, created_at: '2025-01-01', updated_at: '2025-01-01', inscricao_estadual: null, inscricao_municipal: null, cnae: null, suframa: null, regime_especial: null, sugestao_limite_credito: null, observation: null }
      ]);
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

      const req = httpMock.expectOne(`${environment.apiUrl}/businnespartner/read/999`);
      req.flush({ detail: 'Not found' }, { status: 404, statusText: 'Not Found' });
    });
  });
});
