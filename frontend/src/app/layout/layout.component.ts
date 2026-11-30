import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { NotificationService } from '../core/services/notification.service';
import { NAV_ITEMS, NavItem } from '../core/models/navigation.model';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.css'
})
export class LayoutComponent {
  readonly authService = inject(AuthService);
  readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);

  readonly isSidebarOpen = signal(true);
  readonly isMobileOpen = signal(false);

  /**
   * Filtra las opciones de navegación mostrando ÚNICAMENTE las permitidas
   * según los roles y permisos reales del backend.
   */
  readonly allowedNavItems = computed<NavItem[]>(() => {
    return NAV_ITEMS.filter((item) => this.authService.hasRole(item.roles));
  });

  readonly currentUser = this.authService.currentUser;
  readonly currentRole = this.authService.currentRole;
  readonly currentUserName = this.authService.currentUserName;

  toggleSidebar(): void {
    this.isSidebarOpen.update((val) => !val);
  }

  toggleMobileSidebar(): void {
    this.isMobileOpen.update((val) => !val);
  }

  closeMobileSidebar(): void {
    this.isMobileOpen.set(false);
  }

  logout(): void {
    this.authService.logout('/login');
    this.notificationService.info('Has cerrado sesión correctamente.', 'Hasta pronto');
  }

  getRoleBadgeClass(role: string | null): string {
    switch (role?.toUpperCase()) {
      case 'ADMINISTRADOR':
        return 'role-admin';
      case 'MESERO':
        return 'role-mesero';
      case 'COCINERO':
        return 'role-cocinero';
      case 'CAJERO':
        return 'role-cajero';
      default:
        return 'role-default';
    }
  }

  dismissToast(id: number): void {
    this.notificationService.dismiss(id);
  }
}
