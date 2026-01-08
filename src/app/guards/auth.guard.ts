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

  // Modo normal: verifica autenticação
  if (authService.isLoggedIn()) {
    return true;
  }

  // Redirect to login page if not authenticated
  console.log('❌ Auth Guard: Usuário não autenticado, redirecionando para /login');
  router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
  return false;
};
