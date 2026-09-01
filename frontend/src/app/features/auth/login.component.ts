import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="min-h-screen bg-slate-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div class="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div class="inline-flex w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 items-center justify-center text-white shadow-xl shadow-blue-500/20 mb-4">
          <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        </div>
        <h2 class="text-3xl font-extrabold text-slate-900 tracking-tight">Gestión de Inmuebles</h2>
        <p class="mt-2 text-sm text-slate-600">Acceso exclusivo para administradores y gestores</p>
      </div>

      <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div class="bg-white py-8 px-6 shadow-xl shadow-slate-200/50 rounded-2xl sm:px-10 border border-slate-200">
          <form class="space-y-5" (ngSubmit)="onSubmit()">
            <div>
              <label for="email" class="block text-sm font-semibold text-slate-700">Correo Electrónico</label>
              <div class="mt-1.5">
                <input
                  id="email"
                  name="email"
                  type="email"
                  [(ngModel)]="email"
                  required
                  class="block w-full rounded-xl border border-slate-300 px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition sm:text-sm"
                  placeholder="admin@inmobiliaria.com"
                />
              </div>
            </div>

            <div>
              <div class="flex items-center justify-between">
                <label for="password" class="block text-sm font-semibold text-slate-700">Contraseña</label>
                <a routerLink="/auth/forgot-password" class="text-xs font-semibold text-blue-600 hover:text-blue-700">
                  ¿Olvidaste tu contraseña?
                </a>
              </div>
              <div class="mt-1.5">
                <input
                  id="password"
                  name="password"
                  type="password"
                  [(ngModel)]="password"
                  required
                  class="block w-full rounded-xl border border-slate-300 px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition sm:text-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                [disabled]="isLoading()"
                class="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition"
              >
                @if (isLoading()) {
                  <span class="inline-flex items-center gap-2">
                    <svg class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Iniciando sesión...
                  </span>
                } @else {
                  Ingresar al Sistema
                }
              </button>
            </div>
          </form>

          <!-- Test Credentials Helper Box -->
          <div class="mt-6 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1.5">
            <p class="font-bold text-slate-700 mb-1">🔑 Credenciales de prueba disponibles:</p>
            <p><strong>Admin Principal:</strong> <code class="bg-slate-200 px-1.5 py-0.5 rounded">admin&#64;inmobiliaria.com</code> / <code class="bg-slate-200 px-1.5 py-0.5 rounded">Admin123!</code></p>
            <p><strong>Solo Consulta:</strong> <code class="bg-slate-200 px-1.5 py-0.5 rounded">consulta&#64;inmobiliaria.com</code> / <code class="bg-slate-200 px-1.5 py-0.5 rounded">Consulta123!</code></p>
            <p><strong>Gestor:</strong> <code class="bg-slate-200 px-1.5 py-0.5 rounded">gestor&#64;inmobiliaria.com</code> / <code class="bg-slate-200 px-1.5 py-0.5 rounded">Gestor123!</code></p>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  email = '';
  password = '';
  isLoading = signal(false);

  onSubmit() {
    if (!this.email || !this.password) {
      this.toastService.error('Por favor complete todos los campos');
      return;
    }

    this.isLoading.set(true);
    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.toastService.success(`¡Bienvenido, ${res.user.name}!`);
        this.router.navigate(['/complexes']);
      },
      error: (err) => {
        this.isLoading.set(false);
        const msg = err.error?.message || 'Error al iniciar sesión. Verifique sus credenciales.';
        this.toastService.error(msg);
      },
    });
  }
}
