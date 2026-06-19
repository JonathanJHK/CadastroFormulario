import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { eUserRole } from '../../shared/enums/user-role.enum';

export const AuthGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isLoggedIn()) {
    router.navigate(['/auth']);
    return false;
  }

  const userRole = authService.getUserRole(); // Obtém a role do usuário
  const requiredRoles = route.data['roles'] as Array<eUserRole>; // Obtém as roles necessárias para a rota

  if (requiredRoles && (!userRole || !requiredRoles.includes(userRole as eUserRole))) {
    router.navigate(['/unauthorized']); // Redireciona se não tiver permissão
    return false;
  }

  return true;
};
