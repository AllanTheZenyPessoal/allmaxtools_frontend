import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuxiliaryResourceService, ResourceType, AuxiliaryResourceRequest } from './auxiliary-resource.service';
import { environment } from '../../environments/environment';

describe('AuxiliaryResourceService', () => {
  let service: AuxiliaryResourceService;
  let httpMock: HttpTestingController;

  const resourceTypes: ResourceType[] = ['branch', 'freight', 'paymentmethod', 'paymentterm', 'utilization'];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        AuxiliaryResourceService
      ]
    });

    service = TestBed.inject(AuxiliaryResourceService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  resourceTypes.forEach(type => {
    describe(`${type} resource`, () => {
      it(`should GET /${type}/read/{id}`, () => {
        service.getById(type, 1).subscribe(resource => {
          expect(resource.name).toBe('Test');
        });

        const req = httpMock.expectOne(`${environment.apiUrl}/${type}/read/1`);
        expect(req.request.method).toBe('GET');
        req.flush({ name: 'Test', code: 'T1', id_company: 1, IdSynchronizationStatus: null, created_at: '2025-01-01', updated_at: '2025-01-01' });
      });

      it(`should GET /${type}/list/{companyId}`, () => {
        service.listByCompany(type, 5).subscribe(resources => {
          expect(resources.length).toBe(1);
        });

        const req = httpMock.expectOne(`${environment.apiUrl}/${type}/list/5`);
        expect(req.request.method).toBe('GET');
        req.flush([{ name: 'R1', code: 'C1', id_company: 5, IdSynchronizationStatus: null, created_at: '2025-01-01', updated_at: '2025-01-01' }]);
      });

      it(`should POST /${type}/create/`, () => {
        const body: AuxiliaryResourceRequest = { name: 'New', code: 'N1', id_company: 2 };

        service.create(type, body).subscribe(resource => {
          expect(resource.name).toBe('New');
        });

        const req = httpMock.expectOne(`${environment.apiUrl}/${type}/create/`);
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual(body);
        req.flush({ name: 'New', code: 'N1', id_company: 2, IdSynchronizationStatus: null, created_at: '2025-01-01', updated_at: '2025-01-01' });
      });

      it(`should PUT /${type}/update/{id}`, () => {
        const body: AuxiliaryResourceRequest = { name: 'Updated', code: 'U1', id_company: 2 };

        service.update(type, 10, body).subscribe(resource => {
          expect(resource.name).toBe('Updated');
        });

        const req = httpMock.expectOne(`${environment.apiUrl}/${type}/update/10`);
        expect(req.request.method).toBe('PUT');
        expect(req.request.body).toEqual(body);
        req.flush({ name: 'Updated', code: 'U1', id_company: 2, IdSynchronizationStatus: null, created_at: '2025-01-01', updated_at: '2025-01-01' });
      });

      it(`should DELETE /${type}/delete/{id}`, () => {
        service.delete(type, 10).subscribe(response => {
          expect(response).toBeTruthy();
        });

        const req = httpMock.expectOne(`${environment.apiUrl}/${type}/delete/10`);
        expect(req.request.method).toBe('DELETE');
        req.flush({ name: 'Deleted', code: 'D1', id_company: 2, IdSynchronizationStatus: null, created_at: '2025-01-01', updated_at: '2025-01-01' });
      });
    });
  });

  describe('error handling', () => {
    it('should propagate 404 error on getById', () => {
      service.getById('branch', 999).subscribe({
        next: () => fail('should have errored'),
        error: (error) => {
          expect(error.status).toBe(404);
        }
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/branch/read/999`);
      req.flush({ detail: 'Not found' }, { status: 404, statusText: 'Not Found' });
    });
  });
});
