import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, tap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const token = authService.getToken();
  console.debug('[AuthInterceptor] request=', req.method, req.url, 'hasToken=', !!token);

  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    tap(() => {
      console.debug('[AuthInterceptor] response ok=', authReq.method, authReq.url);
    }),
    // Debug startup races: verify first-page requests and final statuses.
    catchError((error: HttpErrorResponse) => {
      console.debug('[AuthInterceptor] response error=', authReq.method, authReq.url, error.status);
      if (error.status === 401 && !req.url.includes('/auth/login')) {
        authService.logout();
        router.navigate(['/login']);
      }
      return throwError(() => error);
    }),
  );
};
