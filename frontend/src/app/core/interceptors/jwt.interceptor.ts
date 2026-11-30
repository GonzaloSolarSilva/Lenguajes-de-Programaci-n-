import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';
import { environment } from '../../../environments/environment';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const notificationService = inject(NotificationService);
  const router = inject(Router);

  const token = authService.getToken();
  const isApiUrl = req.url.startsWith(environment.apiUrl) || req.url.startsWith('/api');
  const isLoginRequest = req.url.includes('/auth/login');

  let authReq = req;
  if (token && isApiUrl && !isLoginRequest) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        // Solo actuar si no es la pantalla de login misma con credenciales erróneas
        if (!isLoginRequest) {
          notificationService.error(
            'Tu sesión ha expirado o las credenciales no son válidas. Por favor, ingresa de nuevo.',
            'Sesión Expirada'
          );
          authService.logout('/login', 'expired');
        }
      } else if (error.status === 403) {
        notificationService.warning(
          'No tienes permisos suficientes para acceder a este recurso o ejecutar esta operación.',
          'Acceso Denegado (403)'
        );
        // Si intentó navegar a una página restringida, redirigir a acceso denegado
        if (req.method === 'GET') {
          router.navigate(['/acceso-denegado']);
        }
      }

      return throwError(() => error);
    })
  );
};
