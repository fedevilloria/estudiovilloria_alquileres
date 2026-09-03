import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DashboardService } from '../../core/services/api.services';
import { ToastService } from '../../core/services/toast.service';
import { AppIconComponent } from '../../shared/components/icon.component';
import { DashboardMetrics } from '../../core/models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, AppIconComponent],
  template: `
    <div class="space-y-6">
      <!-- Title & Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Dashboard de Métricas</h1>
          <p class="text-sm text-slate-500 mt-1">Estadísticas globales de rendimiento financiero, ocupación y mantenimiento</p>
        </div>

        <a
          routerLink="/alerts"
          class="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow transition"
        >
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          Ver Panel de Alertas
        </a>
      </div>

      <!-- Top KPI Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Ocupación -->
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div class="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
            <span class="inline-flex items-center gap-1.5">
              <app-icon name="building" class="w-4 h-4 text-blue-600"></app-icon>
              <span class="leading-none">Tasa de Ocupación</span>
            </span>
            <span class="text-blue-600">{{ metrics()?.occupancy?.occupancyRate || 0 }}%</span>
          </div>
          <p class="text-3xl font-black text-slate-900">
            {{ metrics()?.occupancy?.rentedUnits || 0 }} <span class="text-sm text-slate-400 font-medium">/ {{ metrics()?.occupancy?.totalUnits || 0 }} u.</span>
          </p>
          <div class="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div class="bg-blue-600 h-2 rounded-full" [style.width.%]="metrics()?.occupancy?.occupancyRate || 0"></div>
          </div>
        </div>

        <!-- Facturación Mes Actual -->
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div class="flex items-center justify-between text-xs font-bold text-emerald-600 uppercase tracking-wider">
            <span class="inline-flex items-center gap-1.5">
              <app-icon name="currency" class="w-4 h-4 text-emerald-600"></app-icon>
              <span class="leading-none">Cobrado Este Mes</span>
            </span>
            <span class="text-emerald-700">{{ metrics()?.financial?.collectionRate || 0 }}%</span>
          </div>
          <p class="text-2xl font-black text-slate-900">
            $ {{ (metrics()?.financial?.totalCollectedCurrentMonth || 0) | number:'1.0-0' }}
          </p>
          <p class="text-xs text-slate-400">
            Total emitido: $ {{ (metrics()?.financial?.totalBilledCurrentMonth || 0) | number:'1.0-0' }}
          </p>
        </div>

        <!-- Reparaciones Acumuladas -->
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div class="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
            <span class="inline-flex items-center gap-1.5">
              <app-icon name="wrench" class="w-4 h-4 text-slate-500"></app-icon>
              <span class="leading-none">Reparaciones</span>
            </span>
            <span class="text-slate-600">{{ metrics()?.repairs?.repairsCount || 0 }} intervenciones</span>
          </div>
          <p class="text-2xl font-black text-slate-900">
            $ {{ (metrics()?.repairs?.totalRepairsSpend || 0) | number:'1.0-0' }}
          </p>
          <p class="text-xs text-slate-400">Mantenimiento acumulado</p>
        </div>

        <!-- Morosidad & Pendientes -->
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div class="flex items-center justify-between text-xs font-bold text-rose-600 uppercase tracking-wider">
            <span class="inline-flex items-center gap-1.5">
              <app-icon name="alert-circle" class="w-4 h-4 text-rose-600"></app-icon>
              <span class="leading-none">Meses en Deuda / Mora</span>
            </span>
            <span class="text-rose-600">Alerta</span>
          </div>
          <p class="text-3xl font-black text-rose-600">
            {{ metrics()?.debtStatus?.totalPendingCount || 0 }}
          </p>
          <p class="text-xs text-slate-400">
            {{ metrics()?.debtStatus?.totalMoraCount || 0 }} pagos registrados con mora
          </p>
        </div>
      </div>

      <!-- Financial Monthly Comparison & Occupancy by Complex Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Monthly Revenue History -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h3 class="text-base font-bold text-slate-900">Histórico de Facturación y Cobranza</h3>
          
          <div class="space-y-3">
            @for (m of metrics()?.financial?.monthlyRevenueComparison; track m.period) {
              <div class="bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-xs space-y-1.5">
                <div class="flex items-center justify-between font-bold">
                  <span class="font-mono text-slate-800 text-sm">{{ m.period }}</span>
                  <span class="text-emerald-700">Cobrado: $ {{ m.collected | number:'1.0-0' }}</span>
                </div>
                <div class="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Facturado Total: $ {{ m.billed | number:'1.0-0' }}</span>
                  @if (m.pending > 0) {
                    <span class="text-rose-600 font-bold">Pendiente: $ {{ m.pending | number:'1.0-0' }}</span>
                  } @else {
                    <span class="text-emerald-600 font-bold">100% Cobrado</span>
                  }
                </div>
              </div>
            } @empty {
              <p class="text-xs text-slate-400 py-4 text-center">No hay registros históricos suficientes</p>
            }
          </div>
        </div>

        <!-- Occupancy breakdown by complex -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h3 class="text-base font-bold text-slate-900">Ocupación por Complejo / Edificio</h3>

          <div class="space-y-3">
            @for (c of metrics()?.occupancy?.byComplex; track c.id) {
              <div class="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2">
                <div class="flex items-center justify-between">
                  <span class="font-bold text-slate-900 text-sm">{{ c.alias }}</span>
                  <span class="text-xs font-semibold text-slate-500">{{ c.rented }}/{{ c.total }} alquiladas</span>
                </div>
                <div class="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    class="bg-blue-600 h-2 rounded-full"
                    [style.width.%]="c.total > 0 ? (c.rented / c.total) * 100 : 0"
                  ></div>
                </div>
                <div class="flex justify-between text-[11px] text-slate-400">
                  <span>{{ c.vacant }} unidades disponibles</span>
                  <a [routerLink]="['/complexes', c.id]" class="text-blue-600 font-bold hover:underline">Ver Complejo →</a>
                </div>
              </div>
            } @empty {
              <p class="text-xs text-slate-400 py-4 text-center">No hay complejos cargados</p>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private toastService = inject(ToastService);

  metrics = signal<DashboardMetrics | null>(null);
  isLoading = signal(true);

  ngOnInit() {
    this.loadMetrics();
  }

  loadMetrics() {
    this.isLoading.set(true);
    this.dashboardService.getMetrics().subscribe({
      next: (data) => {
        this.metrics.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
        this.toastService.error('Error al cargar métricas del dashboard');
      },
    });
  }
}
