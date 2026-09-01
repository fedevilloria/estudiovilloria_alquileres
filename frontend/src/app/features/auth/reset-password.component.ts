import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="min-h-screen bg-slate-100 flex flex-col justify-start pt-12 sm:pt-20 md:pt-28 pb-12 sm:px-6 lg:px-8">
      <div class="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div class="inline-flex w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 items-center justify-center text-white text-2xl shadow-xl shadow-blue-500/20 mb-3">
          ⚖️
        </div>
        <h2 class="text-3xl font-extrabold text-slate-900 tracking-tight">Restablecer Contraseña</h2>
        <p class="mt-2 text-sm text-slate-600">Ingresa tu nueva clave de acceso</p>
      </div>

      <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div class="bg-white py-8 px-6 shadow-xl rounded-2xl sm:px-10 border border-slate-200">
          <form class="space-y-5" (ngSubmit)="onSubmit()">
            <div>
              <label for="newPassword" class="block text-sm font-semibold text-slate-700">Nueva Contraseña</label>
              <div class="mt-1.5">
                <input
                  id="newPassword"
                  name="newPassword"
                  type="password"
                  [(ngModel)]="newPassword"
                  required
                  minlength="6"
                  class="block w-full rounded-xl border border-slate-300 px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 sm:text-sm"
                  placeholder="Mínimo 6 caracteres"
                />
              </div>
            </div>

            <div>
              <label for="confirmPassword" class="block text-sm font-semibold text-slate-700">Confirmar Contraseña</label>
              <div class="mt-1.5">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  [(ngModel)]="confirmPassword"
                  required
                  class="block w-full rounded-xl border border-slate-300 px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 sm:text-sm"
                  placeholder="Repite la contraseña"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                [disabled]="isLoading()"
                class="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 transition"
              >
                @if (isLoading()) { Guardando... } @else { Actualizar Contraseña }
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
})
export class ResetPasswordComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);

  token = '';
  newPassword = '';
  confirmPassword = '';
  isLoading = signal(false);

  ngOnInit() {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';
    if (!this.token) {
      this.toastService.error('Token de recuperación no válido o ausente');
      this.router.navigate(['/auth/login']);
    }
  }

  onSubmit() {
    if (!this.newPassword || this.newPassword.length < 6) {
      this.toastService.error('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.toastService.error('Las contraseñas no coinciden');
      return;
    }

    this.isLoading.set(true);
    this.authService.resetPassword({ token: this.token, newPassword: this.newPassword }).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.toastService.success(res.message || 'Contraseña restablecida correctamente');
        this.router.navigate(['/auth/login']);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.toastService.error(err.error?.message || 'Error al restablecer contraseña');
      },
    });
  }
}
