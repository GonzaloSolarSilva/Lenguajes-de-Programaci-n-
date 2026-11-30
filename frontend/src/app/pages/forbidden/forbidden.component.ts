import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-forbidden',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="forbidden-page">
      <div class="forbidden-card">
        <div class="error-badge">Código 403 &bull; Prohibido</div>
        <div class="shield-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>
        <h1>Acceso Restringido</h1>
        <p class="description">
          No cuentas con los permisos necesarios para ingresar a esta sección o ejecutar esta operación.
          La política de seguridad de <strong>Sabor Criollo</strong> restringe este módulo a determinados roles operativos.
        </p>

        <div class="current-role-info">
          <span>Tu rol actual en el sistema:</span>
          <span class="role-chip">{{ currentRole() || 'Sin rol identificado' }}</span>
        </div>

        <div class="actions">
          <a routerLink="/inicio" class="btn-primary">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
              <polyline points="9 22 9 12 15 12 15 22"/>
            </svg>
            <span>Volver a Inicio</span>
          </a>
          <button (click)="logout()" class="btn-secondary">
            <span>Iniciar con otra cuenta</span>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .forbidden-page {
      min-height: calc(100vh - 160px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
    }
    .forbidden-card {
      background: #ffffff;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      padding: 3rem 2.5rem;
      max-width: 580px;
      text-align: center;
      box-shadow: var(--shadow-md);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.25rem;
    }
    .error-badge {
      font-size: 0.72rem;
      font-weight: 800;
      color: #b91c1c;
      background: #fee2e2;
      padding: 0.25rem 0.75rem;
      border-radius: var(--radius-full);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .shield-icon {
      width: 72px;
      height: 72px;
      border-radius: var(--radius-full);
      background: #fee2e2;
      color: #b91c1c;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .shield-icon svg {
      width: 36px;
      height: 36px;
    }
    h1 {
      font-size: 1.8rem;
      font-weight: 800;
      color: var(--text-primary);
    }
    .description {
      color: var(--text-secondary);
      font-size: 0.92rem;
      line-height: 1.6;
    }
    .current-role-info {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: var(--bg-card-muted);
      border: 1px solid var(--border-color);
      padding: 0.5rem 1rem;
      border-radius: var(--radius-md);
      font-size: 0.85rem;
      color: var(--text-muted);
    }
    .role-chip {
      font-weight: 800;
      color: var(--color-terracotta);
    }
    .actions {
      display: flex;
      gap: 0.85rem;
      flex-wrap: wrap;
      justify-content: center;
      margin-top: 0.5rem;
    }
    .btn-primary {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      background: var(--color-terracotta);
      color: #ffffff;
      padding: 0.75rem 1.4rem;
      border-radius: var(--radius-md);
      font-weight: 700;
      font-size: 0.9rem;
      transition: background var(--transition-fast);
    }
    .btn-primary:hover {
      background: var(--color-terracotta-dark);
    }
    .btn-primary svg {
      width: 18px;
      height: 18px;
    }
    .btn-secondary {
      background: var(--bg-card-muted);
      border: 1px solid var(--border-color);
      color: var(--text-secondary);
      padding: 0.75rem 1.25rem;
      border-radius: var(--radius-md);
      font-weight: 600;
      font-size: 0.9rem;
      transition: all var(--transition-fast);
    }
    .btn-secondary:hover {
      background: #e2e8f0;
      color: var(--text-primary);
    }
  `]
})
export class ForbiddenComponent {
  private readonly authService = inject(AuthService);
  readonly currentRole = this.authService.currentRole;

  logout(): void {
    this.authService.logout('/login');
  }
}
