import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AppRole, LoginRequest, LoginResponse, UserProfileResponse } from '../models/auth.model';

const TOKEN_KEY = 'sabor_criollo_token';
const USER_KEY = 'sabor_criollo_user';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly userSignal = signal<LoginResponse | null>(this.loadStoredUser());

  readonly currentUser = this.userSignal.asReadonly();
  readonly isAuthenticated = computed(() => !!this.userSignal() && !!this.getToken());
  readonly currentRole = computed<string | null>(() => this.userSignal()?.rol ?? null);
  readonly currentUserName = computed<string>(() => {
    const user = this.userSignal();
    return user?.nombreCompleto || user?.username || 'Usuario';
  });

  /**
   * Realiza el inicio de sesión real contra POST /api/auth/login.
   */
  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, credentials).pipe(
      tap((response) => {
        if (response && response.token) {
          this.saveSession(response);
        }
      })
    );
  }

  /**
   * Consulta el perfil completo del usuario autenticado en GET /api/auth/me.
   */
  getPerfil(): Observable<UserProfileResponse> {
    return this.http.get<UserProfileResponse>(`${environment.apiUrl}/auth/me`);
  }

  /**
   * Cierra la sesión activa, elimina el token y redirige a la pantalla de login.
   */
  logout(redirectRoute: string = '/login', reason?: string): void {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch (e) {
      console.warn('No se pudo limpiar localStorage:', e);
    }
    this.userSignal.set(null);
    this.router.navigate([redirectRoute], {
      queryParams: reason ? { reason } : undefined
    });
  }

  /**
   * Retorna el token JWT actual almacenado.
   */
  getToken(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  }

  /**
   * Comprueba si el usuario autenticado posee al menos uno de los roles solicitados.
   */
  hasRole(expectedRoles: AppRole | AppRole[] | string | string[]): boolean {
    const role = this.currentRole();
    if (!role) {
      return false;
    }
    const rolesArray = Array.isArray(expectedRoles) ? expectedRoles : [expectedRoles];
    const upperRole = role.toUpperCase();
    return rolesArray.some((r) => r.toUpperCase() === upperRole);
  }

  private saveSession(response: LoginResponse): void {
    try {
      localStorage.setItem(TOKEN_KEY, response.token);
      localStorage.setItem(USER_KEY, JSON.stringify(response));
    } catch (e) {
      console.error('Error al persistir la sesión:', e);
    }
    this.userSignal.set(response);
  }

  private loadStoredUser(): LoginResponse | null {
    try {
      const rawUser = localStorage.getItem(USER_KEY);
      const rawToken = localStorage.getItem(TOKEN_KEY);
      if (!rawUser || !rawToken) {
        return null;
      }
      return JSON.parse(rawUser) as LoginResponse;
    } catch {
      return null;
    }
  }
}
