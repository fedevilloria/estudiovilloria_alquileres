import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="min-h-screen bg-slate-100 flex flex-col justify-start pt-12 sm:pt-20 md:pt-28 pb-12 sm:px-6 lg:px-8">
      <div class="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div class="inline-flex w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 items-center justify-center text-white text-2xl shadow-xl shadow-blue-500/20 mb-3">
          ⚖️
        </div>
        <h2 class="text-3xl font-extrabold text-slate-900 tracking-tight">Recuperar Contraseña</h2>
        <p class="mt-2 text-sm text-slate-600">Ingresa tu email registrado para enviarte un enlace de recuperación</p>
      </div>

      <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div class="bg-white py-8 px-6 shadow-xl rounded-2xl sm:px-10 border border-slate-200">
          @if (submitted()) {
            <div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
              <p class="font-bold">¡Solicitud enviada!</p>
              <p class="mt-1">Si el correo está registrado en el sistema, recibirás las instrucciones para restablecer tu clave.</p>
              <div class="mt-4">
                <a routerLink="/auth/login" class="font-bold text-emerald-900 underline">Volver al inicio de sesión</a>
              </div>
            </div>
          } @else {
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
                    class="block w-full rounded-xl border border-slate-300 px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 sm:text-sm"
                    placeholder="admin@inmobiliaria.com"
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  [disabled]="isLoading()"
                  class="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 transition"
                >
                  @if (isLoading()) { Enviando enlace... } @else { Enviar Enlace de Recuperación }
                </button>
              </div>

              <div class="text-center mt-3">
                <a routerLink="/auth/login" class="text-sm font-medium text-slate-600 hover:text-blue-600">Volver al login</a>
              </div>
            </form>
          }
        </div>
      </div>
    </div>
  `,
})
export class ForgotPasswordComponent {
  private authService = inject(AuthService);
  private toastService = inject(ToastService);

  email = '';
  isLoading = signal(false);
  submitted = signal(false);

  onSubmit() {
    if (!this.email) {
      this.toastService.error('Ingresa tu correo electrónico');
      return;
    }

    this.isLoading.set(true);
    this.authService.forgotPassword(this.email).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.submitted.set(true);
      },
      error: () => {
        this.isLoading.set(false);
        this.submitted.set(true);
      },
    });
  }
}
