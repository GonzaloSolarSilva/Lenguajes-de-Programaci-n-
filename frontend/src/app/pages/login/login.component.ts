import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly notificationService = inject(NotificationService);

  readonly loginForm: FormGroup = this.fb.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    password: ['', [Validators.required]]
  });

  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly showPassword = signal(false);

  constructor() {
    // Si ya está autenticado, redirigir directo al inicio
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/inicio']);
    }

    // Verificar si viene con motivo de cierre/expiración
    const reason = this.route.snapshot.queryParamMap.get('reason');
    if (reason === 'expired') {
      this.errorMessage.set('Tu sesión ha expirado por inactividad. Por favor, identifícate nuevamente.');
    }
  }

  onSubmit(): void {
    if (this.loginForm.invalid || this.isLoading()) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const { username, password } = this.loginForm.value;

    this.authService.login({ username: username.trim(), password }).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        this.notificationService.success(
          `¡Bienvenido(a), ${response.nombreCompleto}! Accediste como ${response.rol}.`,
          'Sesión iniciada'
        );

        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/inicio';
        this.router.navigateByUrl(returnUrl);
      },
      error: (err) => {
        this.isLoading.set(false);
        if (err.status === 401 || err.status === 400) {
          this.errorMessage.set(
            err.error?.mensaje || 'Usuario o contraseña incorrectos. Por favor, verifica tus credenciales.'
          );
        } else if (err.status === 0) {
          this.errorMessage.set(
            'No se pudo conectar con el servidor backend. Comprueba que el servicio Spring Boot esté en ejecución y los orígenes CORS autorizados.'
          );
        } else {
          this.errorMessage.set(
            err.error?.mensaje || 'Ocurrió un error inesperado al intentar iniciar sesión. Inténtalo de nuevo.'
          );
        }
      }
    });
  }

  fillQuickLogin(username: string): void {
    // Solo autocompleta el identificador de usuario; nunca autocompleta contraseñas
    this.loginForm.patchValue({ username, password: '' });
    this.errorMessage.set(null);
  }

  toggleShowPassword(): void {
    this.showPassword.update((val) => !val);
  }
}
