import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AlertsService } from '../../core/services/api.services';
import { ToastService } from '../../core/services/toast.service';
import { BadgeComponent } from '../../shared/components/badge.component';
import { AppIconComponent } from '../../shared/components/icon.component';
import { AlertsResponse } from '../../core/models/models';

@Component({
  selector: 'app-alerts',
  standalone: true,
  imports: [CommonModule, RouterModule, BadgeComponent, AppIconComponent],
  template: `
    <div class="space-y-6">
      <!-- Title & Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Panel de Alertas</h1>
          <p class="text-sm text-slate-500 mt-1">Supervisión automática de vencimientos de contrato, ajustes pendientes y morosidad</p>
        </div>

        <button
          (click)="sendEmailDigest()"
          [disabled]="isSendingEmail()"
          class="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl shadow transition disabled:opacity-50"
        >
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          {{ isSendingEmail() ? 'Enviando...' : 'Enviar Resumen por Email' }}
        </button>
      </div>

      <!-- Top Metric Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p class="text-xs font-bold text-amber-600 uppercase tracking-wider">Contratos por Vencer</p>
          <p class="text-3xl font-black text-slate-900 mt-1">{{ alerts()?.summary?.expiringContractsCount || 0 }}</p>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p class="text-xs font-bold text-blue-600 uppercase tracking-wider">Ajustes Pendientes</p>
          <p class="text-3xl font-black text-slate-900 mt-1">{{ alerts()?.summary?.pendingAdjustmentsCount || 0 }}</p>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p class="text-xs font-bold text-rose-600 uppercase tracking-wider">Meses Adeudados</p>
          <p class="text-3xl font-black text-rose-600 mt-1">{{ alerts()?.summary?.pendingPaymentsCount || 0 }}</p>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p class="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Deuda Acumulada</p>
          <p class="text-2xl font-black text-slate-900 mt-1">
            $ {{ (alerts()?.summary?.totalPendingDebt || 0) | number:'1.0-0' }}
          </p>
        </div>
      </div>

      <!-- Section 1: Expiring Contracts -->
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-6">
        <div class="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <div class="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <app-icon name="hourglass" class="w-4 h-4"></app-icon>
          </div>
          <h3 class="text-base font-bold text-slate-900 leading-none">Contratos Próximos a Vencer (&lt;= 30 días)</h3>
        </div>

        @if (!alerts()?.expiringContracts || alerts()?.expiringContracts?.length === 0) {
          <p class="text-xs text-slate-400 py-4 text-center">No hay contratos por vencer en los próximos 30 días</p>
        } @else {
          <div class="divide-y divide-slate-100">
            @for (c of alerts()?.expiringContracts; track c.contractId) {
              <div class="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
                <div>
                  <div class="flex items-center gap-2">
                    <span class="font-bold text-slate-900 text-sm">{{ c.complexAddress }} — {{ c.identifier }}</span>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                      Vence en {{ c.daysUntilExpiration }} días
                    </span>
                  </div>
                  <p class="text-slate-500 mt-0.5">
                    Inquilino: <strong class="text-slate-700">{{ c.currentTenantName }}</strong> (Tel: {{ c.currentTenantPhone || '-' }}) • Alquiler: $ {{ c.currentRent | number }}
                  </p>
                </div>
                <a
                  [routerLink]="['/units', c.unitId]"
                  class="text-xs font-bold text-blue-600 hover:underline shrink-0"
                >
                  Gestionar Unidad →
                </a>
              </div>
            }
          </div>
        }
      </div>

      <!-- Section 2: Pending Adjustments -->
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-6">
        <div class="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <div class="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
            <app-icon name="chart-up" class="w-4 h-4"></app-icon>
          </div>
          <h3 class="text-base font-bold text-slate-900 leading-none">Inmuebles a los que les Corresponde Ajuste de Alquiler</h3>
        </div>

        @if (!alerts()?.pendingAdjustments || alerts()?.pendingAdjustments?.length === 0) {
          <p class="text-xs text-slate-400 py-4 text-center">No hay unidades pendientes de ajuste periódico</p>
        } @else {
          <div class="divide-y divide-slate-100">
            @for (adj of alerts()?.pendingAdjustments; track adj.contractId) {
              <div class="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
                <div>
                  <div class="flex items-center gap-2">
                    <span class="font-bold text-slate-900 text-sm">{{ adj.complexAlias }} — {{ adj.identifier }}</span>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                      Ajuste {{ adj.adjustmentIndexType }} (cada {{ adj.requiredFrequencyMonths }} meses)
                    </span>
                  </div>
                  <p class="text-slate-500 mt-0.5">
                    Alquiler actual: $ {{ adj.currentRent | number }} • Último ajuste: {{ adj.lastAdjustmentDate ? (adj.lastAdjustmentDate | date:'dd/MM/yyyy') : 'Inicial' }} (hace {{ adj.monthsSinceLastAdjustment }} meses)
                  </p>
                </div>
                <a
                  [routerLink]="['/units', adj.unitId]"
                  class="text-xs font-bold text-blue-600 hover:underline shrink-0"
                >
                  Aplicar Ajuste →
                </a>
              </div>
            }
          </div>
        }
      </div>

      <!-- Section 3: Overdue & Pending Payments -->
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-6">
        <div class="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <div class="w-7 h-7 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
            <app-icon name="alert-triangle" class="w-4 h-4"></app-icon>
          </div>
          <h3 class="text-base font-bold text-slate-900 leading-none">Inquilinos con Pagos Pendientes o Mora Acumulada</h3>
        </div>

        @if (!alerts()?.overduePayments || alerts()?.overduePayments?.length === 0) {
          <p class="text-xs text-slate-400 py-4 text-center">No hay inquilinos en estado deudor o pendiente</p>
        } @else {
          <div class="divide-y divide-slate-100">
            @for (p of alerts()?.overduePayments; track p.paymentId) {
              <div class="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
                <div>
                  <div class="flex items-center gap-2">
                    <span class="font-bold text-slate-900 text-sm">{{ p.complexAlias }} — {{ p.identifier }}</span>
                    <app-badge
                      [type]="p.status === 'PENDIENTE' ? 'pending' : 'late'"
                      [label]="p.status === 'PENDIENTE' ? 'Pendiente de Cobro' : 'Pagado con Mora'"
                      [dot]="true"
                    ></app-badge>
                    <span class="font-mono text-slate-500 font-bold">Período: {{ p.yearMonth }}</span>
                  </div>
                  <p class="text-slate-600 mt-1">
                    Inquilino: <strong class="text-slate-800">{{ p.currentTenantName }}</strong> (Tel: {{ p.currentTenantPhone || '-' }})
                  </p>
                  @if (p.liveExplanation) {
                    <p class="text-rose-700 font-medium mt-0.5">{{ p.liveExplanation }}</p>
                  }
                </div>
                <div class="text-right sm:text-right shrink-0">
                  <p class="font-mono text-sm font-black text-rose-600">$ {{ p.totalOwed | number:'1.0-0' }}</p>
                  <a
                    [routerLink]="['/units', p.unitId]"
                    class="text-[11px] font-bold text-blue-600 hover:underline"
                  >
                    Generar Recibo / Cobrar →
                  </a>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class AlertsComponent implements OnInit {
  private alertsService = inject(AlertsService);
  private toastService = inject(ToastService);

  alerts = signal<AlertsResponse | null>(null);
  isLoading = signal(true);
  isSendingEmail = signal(false);

  ngOnInit() {
    this.loadAlerts();
  }

  loadAlerts() {
    this.isLoading.set(true);
    this.alertsService.getAlerts().subscribe({
      next: (data) => {
        this.alerts.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
        this.toastService.error('Error al cargar alertas');
      },
    });
  }

  sendEmailDigest() {
    this.isSendingEmail.set(true);
    this.alertsService.sendDigest().subscribe({
      next: (res) => {
        this.isSendingEmail.set(false);
        this.toastService.success(res.message || 'Resumen enviado correctamente');
      },
      error: () => {
        this.isSendingEmail.set(false);
        this.toastService.error('Error al enviar resumen de alertas');
      },
    });
  }
}
