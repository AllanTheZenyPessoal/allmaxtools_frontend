import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from 'app/services';
import { environment } from '../../environments/environment';

/**
 * Guard to protect routes that require authentication
 * Em modo desenvolvimento (skipAuthentication=true), permite acesso sem login
 */
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // 🔓 Modo desenvolvimento: permite acesso sem autenticação
  if (environment.skipAuthentication) {
    console.log('🔓 Auth Guard: Acesso permitido (skipAuthentication=true)');
    if (environment.disableHttpCalls) {
      console.log('🚫 HTTP desabilitado (disableHttpCalls=true) - Modo offline completo');
    }
    return true;
  }

  // Modo normal: verifica autenticação e validade do token
  if (authService.isLoggedIn() && authService.isTokenValid()) {
    return true;
  }

  // Token expirado — limpar sessão
  if (authService.isLoggedIn() && !authService.isTokenValid()) {
    authService.logout();
  }

  // Redirect to welcome page if not authenticated
  router.navigate(['/'], { queryParams: { returnUrl: state.url, login: 'true' } });
  return false;
};
