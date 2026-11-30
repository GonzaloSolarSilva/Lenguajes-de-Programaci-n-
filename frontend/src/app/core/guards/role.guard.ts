import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';
import { AppRole } from '../models/auth.model';

export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const notificationService = inject(NotificationService);

  const expectedRoles = route.data['expectedRoles'] as AppRole[] | undefined;

  // Si no se especificaron roles esperados, solo requerimos estar autenticado
  if (!expectedRoles || expectedRoles.length === 0) {
    return true;
  }

  if (authService.hasRole(expectedRoles)) {
    return true;
  }

  notificationService.warning(
    `Tu rol actual (${authService.currentRole() ?? 'Sin rol'}) no tiene autorización para acceder a esta sección.`,
    'Ruta Restringida'
  );

  return router.createUrlTree(['/acceso-denegado']);
};
