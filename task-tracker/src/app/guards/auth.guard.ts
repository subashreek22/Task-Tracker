import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const authed = authService.isAuthenticated();
  console.debug('[AuthGuard] isAuthenticated=', authed);

  if (authed) {
    return true;
  }

  console.debug('[AuthGuard] redirecting to /login');
  return router.createUrlTree(['/login']);
};
