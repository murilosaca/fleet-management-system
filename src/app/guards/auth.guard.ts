import { CanActivateFn, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { Role } from '../models';

export const AuthGuard: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isLoggedIn()) {
    // Se não estiver logado, redireciona para a página de login
    router.navigate(['/login']);
    return false;
  }

  const requiredRoles = route.data['roles'] as Role[];

  if (requiredRoles && requiredRoles.length > 0) {
    if (authService.hasRole(requiredRoles)) {
      return true; // Usuário logado e tem a role necessária
    } else {
      // Usuário logado, mas não tem a role. Redireciona para um dashboard apropriado ou página de acesso negado.
      const currentUser = authService.getCurrentUser();
      if (currentUser?.perfil === Role.Administrador) {
        router.navigate(['/admin/dashboard']);
      } else if (currentUser?.perfil === Role.Motorista) {
        router.navigate(['/motorista/dashboard']);
      } else {
        router.navigate(['/login']); // Fallback
      }
      return false;
    }
  }

  // Se não houver roles específicas na rota, apenas verifica se está logado
  return true;
};