import { inject } from '@angular/core';
import { Router, CanActivateFn, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from 'app/services';
import { UserRole } from '../models/user.model';

/**
 * Guard to protect routes based on user role
 * Usage in routes: canActivate: [roleGuard], data: { roles: [UserRole.SUPER_ADMIN] }
 */
export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const currentUser = authService.getCurrentUser();
  
  if (!currentUser) {
    router.navigate(['/landing']);
    return false;
  }

  const requiredRoles = route.data['roles'] as UserRole[];
  
  if (!requiredRoles || requiredRoles.length === 0) {
    return true;
  }

  if (requiredRoles.includes(currentUser.role)) {
    return true;
  }

  // User doesn't have the required role
  router.navigate(['/home']);
  return false;
};

/**
 * Guard for super admin only routes
 */
export const superAdminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isSuperAdmin()) {
    return true;
  }

  router.navigate(['/home']);
  return false;
};

/**
 * Guard for company admin and super admin routes
 */
export const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.canManageUsers()) {
    return true;
  }

  router.navigate(['/home']);
  return false;
};

/**
 * Guard for partner (company admin) routes
 * Permite acesso para PARTNER e SUPER_ADMIN
 */
export const partnerGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const currentUser = authService.getCurrentUser();

  if (currentUser && (currentUser.role === UserRole.PARTNER || currentUser.role === UserRole.SUPER_ADMIN)) {
    return true;
  }

  router.navigate(['/home']);
  return false;
};

/**
 * Guard for sales routes - allows ADMIN, USER and SUPER_ADMIN
 */
export const salesGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const currentUser = authService.getCurrentUser();

  if (currentUser && (
    currentUser.role === UserRole.ADMIN || 
    currentUser.role === UserRole.USER || 
    currentUser.role === UserRole.SUPER_ADMIN
  )) {
    return true;
  }

  router.navigate(['/home']);
  return false;
};
