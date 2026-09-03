import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { AppIconComponent } from './icon.component';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, AppIconComponent],
  template: `
    <!-- Mobile Backdrop -->
    @if (isOpen) {
      <div
        class="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden no-print transition-opacity duration-300"
        (click)="closeSidebar.emit()"
      ></div>
    }

    <!-- Sidebar Container -->
    <aside
      class="fixed lg:sticky top-0 lg:top-16 left-0 z-50 lg:z-30 h-screen lg:h-[calc(100vh-4rem)] w-72 max-w-[85vw] lg:w-64 bg-white text-slate-900 border-r border-slate-200 transition-all duration-300 ease-in-out no-print flex flex-col justify-between shadow-2xl lg:shadow-none overflow-hidden"
      [ngClass]="isOpen 
        ? 'translate-x-0 opacity-100' 
        : '-translate-x-full lg:w-0 lg:opacity-0 lg:pointer-events-none lg:border-r-0 opacity-0 pointer-events-none border-r-0'"
    >
      <!-- 1. Top Header on Mobile (Always visible at top of drawer) -->
      <div class="lg:hidden p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/80 shrink-0">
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

      <!-- 2. Navigation Links (Scrollable area, flex-1 min-h-0) -->
      <nav class="p-4 space-y-2 overflow-y-auto flex-1 min-h-0 bg-white">
        <!-- Complejos (HOME) -->
        <a
          routerLink="/complexes"
          routerLinkActive="bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs"
          [routerLinkActiveOptions]="{ exact: false }"
          (click)="onNavLinkClick()"
          class="flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition"
        >
          <svg class="w-5 h-5 text-blue-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <span class="truncate">Complejos y Unidades</span>
        </a>

        <!-- Alertas -->
        <a
          routerLink="/alerts"
          routerLinkActive="bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs"
          (click)="onNavLinkClick()"
          class="flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition"
        >
          <svg class="w-5 h-5 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          <span class="truncate">Panel de Alertas</span>
        </a>

        <!-- Dashboard de Métricas -->
        <a
          routerLink="/dashboard"
          routerLinkActive="bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs"
          (click)="onNavLinkClick()"
          class="flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition"
        >
          <svg class="w-5 h-5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <span class="truncate">Dashboard y Métricas</span>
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
            class="flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition"
          >
            <svg class="w-5 h-5 text-indigo-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            <span class="truncate">Usuarios y Roles</span>
          </a>

          <!-- Configuración -->
          <a
            routerLink="/settings"
            routerLinkActive="bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs"
            (click)="onNavLinkClick()"
            class="flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition"
          >
            <svg class="w-5 h-5 text-slate-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span class="truncate">Configuración</span>
          </a>
        }

        <div class="pt-3 pb-1">
          <p class="px-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">Soporte y Guías</p>
        </div>

        <!-- Ayuda y Tutoriales -->
        <a
          routerLink="/help"
          routerLinkActive="bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs"
          (click)="onNavLinkClick()"
          class="flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition"
        >
          <svg class="w-5 h-5 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          <span class="truncate">Ayuda y Tutoriales</span>
          <span class="ml-auto px-1.5 py-0.5 rounded text-[10px] font-black bg-blue-100 text-blue-700">Guías</span>
        </a>
      </nav>

      <!-- 3. Help Widget / Quick Assist Card (Bottom Left) -->
      <div class="px-4 py-3.5 bg-gradient-to-br from-blue-50/90 to-indigo-50/60 border-t border-slate-200 shrink-0">
        <div class="flex items-center justify-between gap-2 mb-1.5">
          <div class="inline-flex items-center gap-2">
            <app-icon name="lightbulb" class="w-4 h-4 text-amber-500"></app-icon>
            <span class="text-xs font-bold text-slate-900 leading-none">¿Dudas del sistema?</span>
          </div>
          <span class="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-blue-600 text-white">8 Guías</span>
        </div>
        <p class="text-[11px] text-slate-600 leading-snug mb-2.5">
          Aprende a cargar complejos, unidades, comprobantes y recibos.
        </p>
        <a
          routerLink="/help"
          (click)="onNavLinkClick()"
          class="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition active:scale-95"
        >
          <span>Abrir Tutoriales</span>
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
        </a>
      </div>

      <!-- 4. Footer (Always at bottom) -->
      <div class="p-3.5 border-t border-slate-200 text-xs text-slate-500 bg-slate-50/50 shrink-0 flex items-center justify-between">
        <div>
          <p class="font-bold text-slate-800 text-[11px]">Estudio Villoria</p>
          <p class="text-[10px] text-slate-500">Gestión de Alquileres v1.0</p>
        </div>
        <span class="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">Online</span>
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
