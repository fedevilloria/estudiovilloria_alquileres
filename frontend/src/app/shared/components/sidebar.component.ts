import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <!-- Mobile Backdrop -->
    @if (isOpen) {
      <div
        class="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden no-print transition-opacity duration-300"
        (click)="closeSidebar.emit()"
      ></div>
    }

    <!-- Sidebar Container (Responsive for Mobile Drawer & Desktop Collapsible Sidebar) -->
    <aside
      class="fixed lg:sticky top-0 lg:top-16 left-0 z-50 lg:z-30 h-screen lg:h-[calc(100vh-4rem)] bg-white text-slate-900 border-r border-slate-200 transition-all duration-300 ease-in-out no-print shrink-0 flex flex-col justify-between shadow-2xl lg:shadow-none overflow-y-auto overflow-x-hidden"
      [ngClass]="isOpen 
        ? 'w-72 max-w-[85vw] lg:w-64 translate-x-0 opacity-100' 
        : 'w-0 max-w-0 lg:w-0 -translate-x-full lg:w-0 lg:opacity-0 lg:pointer-events-none lg:border-r-0 lg:overflow-hidden opacity-0 pointer-events-none border-r-0'"
    >
      <div class="w-72 max-w-[85vw] lg:w-64 flex flex-col h-full justify-between shrink-0">
        <!-- Top header on mobile with Logo & Close Button -->
        <div class="lg:hidden p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/80">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-xs">
              ⚖️
            </div>
            <div>
              <span class="text-sm font-extrabold text-slate-900 block leading-tight">Estudio Villoria</span>
              <span class="text-[10px] text-blue-600 font-bold tracking-wider uppercase block">Alquileres</span>
            </div>
          </div>

          <button
            (click)="closeSidebar.emit()"
            class="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition cursor-pointer"
            title="Cerrar Menú"
            aria-label="Cerrar Menú"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Navigation Links -->
        <div class="p-4 space-y-1.5 overflow-y-auto flex-1">
          <!-- Complejos (HOME) -->
          <a
            routerLink="/complexes"
            routerLinkActive="bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs"
            [routerLinkActiveOptions]="{ exact: false }"
            (click)="onNavLinkClick()"
            class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition"
          >
            <svg class="w-5 h-5 text-blue-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <span>Complejos y Unidades</span>
          </a>

          <!-- Alertas -->
          <a
            routerLink="/alerts"
            routerLinkActive="bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs"
            (click)="onNavLinkClick()"
            class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition"
          >
            <svg class="w-5 h-5 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <span>Panel de Alertas</span>
          </a>

          <!-- Dashboard de Métricas -->
          <a
            routerLink="/dashboard"
            routerLinkActive="bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs"
            (click)="onNavLinkClick()"
            class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition"
          >
            <svg class="w-5 h-5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <span>Dashboard y Métricas</span>
          </a>

          @if (authService.isAdmin()) {
            <div class="pt-4 pb-1">
              <p class="px-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">Administración</p>
            </div>

            <!-- Gestión de Usuarios -->
            <a
              routerLink="/users"
              routerLinkActive="bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs"
              (click)="onNavLinkClick()"
              class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition"
            >
              <svg class="w-5 h-5 text-indigo-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <span>Usuarios y Roles</span>
            </a>

            <!-- Configuración -->
            <a
              routerLink="/settings"
              routerLinkActive="bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs"
              (click)="onNavLinkClick()"
              class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition"
            >
              <svg class="w-5 h-5 text-slate-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>Configuración</span>
            </a>
          }
        </div>

        <!-- Footer Info -->
        <div class="p-4 border-t border-slate-200 text-xs text-slate-500 bg-slate-50/50">
          <p class="font-bold text-slate-800">Estudio Villoria</p>
          <p class="mt-0.5 text-[11px] text-slate-500">Gestión de Alquileres v1.0</p>
        </div>
      </div>
    </aside>
  `,
})
export class SidebarComponent {
  authService = inject(AuthService);

  @Input() isOpen = true;
  @Output() closeSidebar = new EventEmitter<void>();

  onNavLinkClick() {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      this.closeSidebar.emit();
    }
  }
}
