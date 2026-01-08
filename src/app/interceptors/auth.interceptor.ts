import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from 'app/services';
import { environment } from '../../environments/environment';
import { of } from 'rxjs';

/**
 * Interceptor to add authentication token to HTTP requests
 * Priority:
 * 1. Se disableHttpCalls=true, retorna resposta mockada (sem chamar API)
 * 2. Token from localStorage (login do usuário)
 * 3. Token permanente do environment (desenvolvimento/testes)
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  
  // 🚫 Modo offline: Desabilita TODAS as chamadas HTTP
  if (environment.disableHttpCalls) {
    console.log('🚫 HTTP desabilitado (modo offline):', req.method, req.url);
    
    // Retorna uma resposta mockada genérica
    return of(new HttpResponse({
      status: 200,
      body: {
        success: true,
        message: 'Modo offline - Chamada HTTP desabilitada',
        data: []
      }
    }));
  }
  
  // Tentar obter token do localStorage primeiro
  let token = authService.getToken();
  
  // Se não houver token no localStorage, usar token permanente do environment (se configurado)
  if (!token && environment.permanentBearerToken) {
    token = environment.permanentBearerToken;
    console.log('🔑 Usando token permanente do environment para desenvolvimento');
  }

  if (token) {
    const clonedRequest = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(clonedRequest);
  }

  return next(req);
};
