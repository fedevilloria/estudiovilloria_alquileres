import { Component, EventEmitter, inject, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  host: {
    class: 'sticky top-0 z-50 block w-full bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs'
  },
  template: `
    <header class="w-full">
      <div class="w-full px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          
          <!-- Left: Hamburger Button & Brand Logo -->
          <div class="flex items-center gap-3">
            <!-- Hamburger button for toggling sidebar menu (accessible on all screen sizes) -->
            <button
              (click)="toggleSidebar.emit()"
              class="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition flex items-center justify-center cursor-pointer"
              title="Ocultar / Mostrar Menú de Navegación"
              aria-label="Alternar Menú Lateral"
            >
              <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <!-- Brand Logo -->
            <a routerLink="/complexes" class="flex items-center gap-2.5 group">
              <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform text-lg">
                ⚖️
              </div>
              <div>
                <span class="text-base font-extrabold text-slate-900 tracking-tight block leading-tight">Estudio Villoria</span>
                <span class="text-[10px] text-blue-600 font-bold tracking-wider uppercase block">Alquileres</span>
              </div>
            </a>
          </div>

          <!-- Right: User Avatar & Dropdown Menu -->
          <div class="relative flex items-center gap-3">
            @if (authService.currentUser(); as user) {
              <!-- User Trigger Button -->
              <button
                (click)="isUserMenuOpen.set(!isUserMenuOpen())"
                class="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-slate-100 transition cursor-pointer"
                title="Perfil y Opciones de Usuario"
              >
                <div class="hidden sm:flex flex-col text-right">
                  <span class="text-xs font-bold text-slate-800">{{ user.name }}</span>
                  <span class="text-[11px] font-semibold text-blue-600">{{ getRoleLabel(user.role) }}</span>
                </div>

                <div class="w-9 h-9 rounded-xl bg-blue-600 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                  {{ (user.name || 'U').charAt(0).toUpperCase() }}
                </div>

                <svg class="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              <!-- Dropdown Menu -->
              @if (isUserMenuOpen()) {
                <!-- Backdrop to close dropdown on click outside -->
                <div
                  class="fixed inset-0 z-40 bg-transparent"
                  (click)="isUserMenuOpen.set(false)"
                ></div>

                <div
                  class="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 py-2 z-50 text-slate-900"
                >
                  <div class="px-4 py-2.5 border-b border-slate-100">
                    <p class="text-xs font-bold text-slate-900">{{ user.name }}</p>
                    <p class="text-[11px] text-slate-500 font-mono">{{ user.email }}</p>
                    <span class="inline-block mt-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                      {{ getRoleLabel(user.role) }}
                    </span>
                  </div>

                  <div class="py-1 text-xs">
                    <a
                      routerLink="/complexes"
                      (click)="isUserMenuOpen.set(false)"
                      class="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition"
                    >
                      <svg class="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                      <span>Complejos y Unidades</span>
                    </a>

                    <a
                      routerLink="/alerts"
                      (click)="isUserMenuOpen.set(false)"
                      class="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition"
                    >
                      <svg class="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                      </svg>
                      <span>Panel de Alertas</span>
                    </a>

                    @if (authService.isAdmin()) {
                      <a
                        routerLink="/settings"
                        (click)="isUserMenuOpen.set(false)"
                        class="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition"
                      >
                        <svg class="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span>Configuración</span>
                      </a>
                    }

                    <a
                      routerLink="/help"
                      (click)="isUserMenuOpen.set(false)"
                      class="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition"
                    >
                      <svg class="w-4 h-4 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                      <span>Ayuda y Tutoriales</span>
                    </a>
                  </div>

                  <div class="pt-1 border-t border-slate-100">
                    <button
                      (click)="logout()"
                      class="w-full flex items-center gap-2 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 transition text-left cursor-pointer"
                    >
                      <svg class="w-4 h-4 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      Cerrar Sesión
                    </button>
                  </div>
                </div>
              }
            }
          </div>

        </div>
      </div>
    </header>
  `,
})
export class NavbarComponent {
  authService = inject(AuthService);
  @Output() toggleSidebar = new EventEmitter<void>();

  isUserMenuOpen = signal(false);

  logout() {
    this.isUserMenuOpen.set(false);
    this.authService.logout();
  }

  getRoleLabel(role: string): string {
    switch (role) {
      case 'ADMIN_PRINCIPAL': return 'Admin Principal';
      case 'ADMIN': return 'Administrador';
      case 'GESTOR': return 'Gestor';
      case 'CONSULTA': return 'Solo Lectura';
      default: return role;
    }
  }
}
