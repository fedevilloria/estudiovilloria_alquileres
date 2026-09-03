import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import {
  UnitsService,
  ContractsService,
  PaymentsService,
  RepairsService,
  ReceiptsService,
  UploadsService,
} from '../../core/services/api.services';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { ModalComponent } from '../../shared/components/modal.component';
import { BadgeComponent } from '../../shared/components/badge.component';
import { ReceiptModalComponent } from '../receipts/receipt-modal.component';
import { AppIconComponent } from '../../shared/components/icon.component';
import {
  Unit,
  Contract,
  PaymentVoucher,
  Repair,
  PaymentReceipt,
  AdjustmentFrequency,
  AdjustmentIndexType,
  PaymentStatus,
} from '../../core/models/models';
import { resolveFileUrl } from '../../core/utils/file-url.util';

@Component({
  selector: 'app-unit-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, ModalComponent, BadgeComponent, ReceiptModalComponent, AppIconComponent],
  template: `
    <div class="space-y-6">
      <!-- Top Breadcrumbs & Unit Header -->
      <div>
        <nav class="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-2">
          <a routerLink="/complexes" class="hover:text-blue-600">Complejos</a>
          <span>/</span>
          <a [routerLink]="['/complexes', unit()?.complexId]" class="hover:text-blue-600">{{ unit()?.complex?.alias }}</a>
          <span>/</span>
          <span class="text-slate-900">{{ unit()?.identifier || 'Cargando...' }}</span>
        </nav>

        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div>
            <div class="flex items-center gap-3">
              <!-- Back Arrow Button -->
              <button
                (click)="goBack()"
                class="p-2 -ml-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition flex items-center justify-center shrink-0"
                title="Volver a unidades del complejo"
              >
                <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>

              <h1 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {{ unit()?.identifier }}
              </h1>
              <app-badge
                [type]="unit()?.status === 'RENTED' ? 'rented' : 'vacant'"
                [label]="unit()?.status === 'RENTED' ? 'Alquilado' : 'Disponible'"
                [dot]="true"
              ></app-badge>
            </div>
            <p class="text-xs sm:text-sm text-slate-500 mt-1 sm:ml-10 flex items-center gap-1.5">
              <span>{{ unit()?.complex?.address }} — {{ unit()?.identifier }}</span>
              <span>•</span>
              <span>{{ unit()?.complex?.alias }}</span>
            </p>
          </div>

          <!-- Quick Actions -->
          <div class="flex flex-wrap items-center gap-2">
            <button
              (click)="openReceiptGenerator()"
              class="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-bold rounded-xl shadow-md transition flex items-center gap-2"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Generar Recibo
            </button>

            @if (authService.canEdit()) {
              <button
                (click)="openChangeTenantModal()"
                class="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition flex items-center gap-1.5"
              >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Cambiar Inquilino
              </button>
            }
          </div>
        </div>
      </div>

      <!-- Current Tenant Ribbon -->
      @if (unit()?.status === 'RENTED') {
        <div class="bg-gradient-to-r from-blue-50 to-indigo-50/40 p-4 rounded-2xl border border-blue-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-blue-600 text-white font-black flex items-center justify-center text-sm shadow">
              {{ (unit()?.currentTenantName || 'I').charAt(0).toUpperCase() }}
            </div>
            <div>
              <p class="text-[10px] font-bold uppercase tracking-wider text-blue-700">Inquilino Actual</p>
              <p class="font-bold text-slate-900 text-sm">{{ unit()?.currentTenantName }}</p>
            </div>
          </div>
          <div class="flex items-center gap-4 text-slate-600">
            @if (unit()?.currentTenantPhone) {
              <span class="inline-flex items-center gap-1.5">
                <app-icon name="phone" class="w-3.5 h-3.5 text-blue-600"></app-icon>
                <span class="leading-none">{{ unit()?.currentTenantPhone }}</span>
              </span>
            }
            @if (unit()?.currentTenantEmail) {
              <span class="inline-flex items-center gap-1.5">
                <app-icon name="mail" class="w-3.5 h-3.5 text-blue-600"></app-icon>
                <span class="leading-none">{{ unit()?.currentTenantEmail }}</span>
              </span>
            }
            @if (unit()?.rentalStartDate) {
              <span class="text-slate-400">Inicio: {{ unit()?.rentalStartDate | date:'dd/MM/yyyy' }}</span>
            }
          </div>
        </div>
      }

      <!-- Navigation Tabs -->
      <div class="border-b border-slate-200">
        <div class="flex space-x-2 sm:space-x-4 overflow-x-auto pb-px">
          <button
            (click)="activeTab = 'contracts'"
            class="py-3 px-4 text-xs sm:text-sm font-bold border-b-2 transition whitespace-nowrap inline-flex items-center gap-2 cursor-pointer"
            [ngClass]="activeTab === 'contracts' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'"
          >
            <app-icon name="contract" class="w-4 h-4"></app-icon>
            <span class="leading-none">Contrato</span>
            @if (unit()?.activeContract) {
              <span class="px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded text-[10px] leading-none">Activo</span>
            }
          </button>

          <button
            (click)="activeTab = 'payments'"
            class="py-3 px-4 text-xs sm:text-sm font-bold border-b-2 transition whitespace-nowrap inline-flex items-center gap-2 cursor-pointer"
            [ngClass]="activeTab === 'payments' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'"
          >
            <app-icon name="card" class="w-4 h-4"></app-icon>
            <span class="leading-none">Comprobantes y Pagos</span>
            <span class="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full text-xs font-semibold leading-none">
              {{ unit()?.payments?.length || 0 }}
            </span>
          </button>

          <button
            (click)="activeTab = 'repairs'"
            class="py-3 px-4 text-xs sm:text-sm font-bold border-b-2 transition whitespace-nowrap inline-flex items-center gap-2 cursor-pointer"
            [ngClass]="activeTab === 'repairs' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'"
          >
            <app-icon name="wrench" class="w-4 h-4"></app-icon>
            <span class="leading-none">Reparaciones</span>
            <span class="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full text-xs font-semibold leading-none">
              {{ unit()?.repairs?.length || 0 }}
            </span>
          </button>

          <button
            (click)="activeTab = 'receipts'"
            class="py-3 px-4 text-xs sm:text-sm font-bold border-b-2 transition whitespace-nowrap inline-flex items-center gap-2 cursor-pointer"
            [ngClass]="activeTab === 'receipts' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'"
          >
            <app-icon name="receipt" class="w-4 h-4"></app-icon>
            <span class="leading-none">Recibos Emitidos</span>
            <span class="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full text-xs font-semibold leading-none">
              {{ unit()?.receipts?.length || 0 }}
            </span>
          </button>

          <button
            (click)="activeTab = 'tenants'"
            class="py-3 px-4 text-xs sm:text-sm font-bold border-b-2 transition whitespace-nowrap inline-flex items-center gap-2 cursor-pointer"
            [ngClass]="activeTab === 'tenants' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'"
          >
            <app-icon name="users" class="w-4 h-4"></app-icon>
            <span class="leading-none">Historial Inquilinos</span>
            <span class="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full text-xs font-semibold leading-none">
              {{ unit()?.tenantHistory?.length || 0 }}
            </span>
          </button>
        </div>
      </div>

      <!-- ========================================== -->
      <!-- TAB 1: CONTRATO -->
      <!-- ========================================== -->
      @if (activeTab === 'contracts') {
        <div class="space-y-6">
          @if (unit()?.activeContract; as contract) {
            <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
              <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div class="flex items-center gap-2">
                    <h3 class="text-lg font-bold text-slate-900">Contrato Vigente</h3>
                    <span class="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">Activo</span>
                  </div>
                  <p class="text-xs text-slate-500 mt-0.5">
                    Vigencia: {{ contract.startDate | date:'dd/MM/yyyy' }} al {{ contract.endDate | date:'dd/MM/yyyy' }}
                  </p>
                </div>

                <div class="flex items-center gap-2">
                  @if (contract.pdfUrl) {
                    <a
                      [href]="resolveUrl(contract.pdfUrl)"
                      target="_blank"
                      class="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition flex items-center gap-1.5"
                    >
                      <svg class="w-4 h-4 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                      Ver PDF Contrato
                    </a>
                  }

                  @if (authService.canEdit()) {
                    <button
                      (click)="openApplyAdjustmentModal(contract)"
                      class="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-1.5"
                    >
                      <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                      </svg>
                      Aplicar Ajuste
                    </button>
                  }
                </div>
              </div>

              <!-- Contract Financial & Adjustment Details Grid -->
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div class="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Alquiler Inicial</p>
                  <p class="text-lg font-black text-slate-700 mt-1">$ {{ contract.initialRentAmount | number:'1.0-0' }}</p>
                </div>
                <div class="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                  <p class="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Alquiler Vigente</p>
                  <p class="text-lg font-black text-blue-950 mt-1">$ {{ contract.currentRentAmount | number:'1.0-0' }}</p>
                </div>
                <div class="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Periodicidad de Ajuste</p>
                  <p class="text-sm font-bold text-slate-800 mt-1">
                    Cada {{ contract.adjustmentFrequency === 'EVERY_4_MONTHS' ? '4 Meses' : '3 Meses' }}
                  </p>
                </div>
                <div class="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Índice de Ajuste</p>
                  <p class="text-sm font-bold text-slate-800 mt-1">{{ contract.adjustmentIndexType }}</p>
                </div>
              </div>

              <div class="p-4 bg-slate-50 rounded-xl border border-slate-100 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <span class="font-bold text-slate-700">Último ajuste aplicado:</span>
                  <span class="text-slate-600 ml-1">
                    {{ contract.lastAdjustmentDate ? (contract.lastAdjustmentDate | date:'dd/MM/yyyy') : 'No registrado' }}
                    @if (contract.lastAdjustmentPercentage) {
                      ({{ contract.lastAdjustmentPercentage }}%)
                    }
                  </span>
                </div>
                @if (contract.notes) {
                  <p class="text-slate-500 italic">{{ contract.notes }}</p>
                }
              </div>
            </div>
          } @else {
            <div class="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm">
              <h3 class="text-base font-bold text-slate-800">No hay contrato activo cargado</h3>
              <p class="text-xs text-slate-500 mt-1">Carga los datos estructurados del contrato de alquiler y el archivo PDF adjunto.</p>
              @if (authService.canEdit()) {
                <button
                  (click)="openCreateContractModal()"
                  class="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow transition"
                >
                  Cargar Contrato
                </button>
              }
            </div>
          }

          <!-- Contract History / Actions -->
          @if (unit()?.contracts && (unit()?.contracts?.length || 0) > 1) {
            <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h4 class="text-sm font-bold text-slate-800 mb-3">Historial de Contratos Anteriores</h4>
              <div class="divide-y divide-slate-100 text-xs">
                @for (c of unit()?.contracts; track c.id) {
                  @if (!c.isActive) {
                    <div class="py-2.5 flex items-center justify-between">
                      <div>
                        <span class="font-semibold text-slate-800">{{ c.startDate | date:'dd/MM/yyyy' }} al {{ c.endDate | date:'dd/MM/yyyy' }}</span>
                        <span class="text-slate-400 ml-2">Monto: $ {{ c.currentRentAmount | number }}</span>
                      </div>
                      @if (c.pdfUrl) {
                        <a [href]="resolveUrl(c.pdfUrl)" target="_blank" class="text-blue-600 hover:underline">Ver PDF</a>
                      }
                    </div>
                  }
                }
              </div>
            </div>
          }

          @if (unit()?.activeContract && authService.canEdit()) {
            <div class="flex justify-end">
              <button
                (click)="openCreateContractModal()"
                class="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition"
              >
                Cargar Nuevo Contrato (Reemplazar Vigente)
              </button>
            </div>
          }
        </div>
      }

      <!-- ========================================== -->
      <!-- TAB 2: COMPROBANTES Y ESTADO MENSUAL -->
      <!-- ========================================== -->
      @if (activeTab === 'payments') {
        <div class="space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 class="text-base font-bold text-slate-900">Estado de Pago Mensual y Comprobantes</h3>
              <p class="text-xs text-slate-500">Vencimiento del 1 al 10. A partir del día 11 se aplica interés diario simple.</p>
            </div>

            @if (authService.canEdit()) {
              <button
                (click)="openCreatePaymentModal()"
                class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-1.5"
              >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg>
                Registrar Comprobante / Pago
              </button>
            }
          </div>

          @if (!unit()?.payments || unit()?.payments?.length === 0) {
            <div class="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm">
              <p class="text-sm font-semibold text-slate-700">No hay pagos registrados para esta unidad</p>
            </div>
          } @else {
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              @for (p of unit()?.payments; track p.id) {
                <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                  <div class="flex items-center justify-between">
                    <span class="text-sm font-black text-slate-900 font-mono">{{ p.yearMonth }}</span>
                    <app-badge
                      [type]="p.status === 'PAGADO_A_TIEMPO' ? 'on_time' : (p.status === 'PAGADO_CON_MORA' ? 'late' : 'pending')"
                      [label]="p.status === 'PAGADO_A_TIEMPO' ? 'Pagado a tiempo' : (p.status === 'PAGADO_CON_MORA' ? 'Pagado con mora' : 'Pendiente')"
                      [dot]="true"
                    ></app-badge>
                  </div>

                  <div class="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p class="text-slate-400 text-[10px] uppercase font-bold">Monto Alquiler</p>
                      <p class="font-bold text-slate-800">$ {{ p.rentAmount | number:'1.0-0' }}</p>
                    </div>
                    <div>
                      <p class="text-slate-400 text-[10px] uppercase font-bold">Fecha de Pago</p>
                      <p class="font-semibold text-slate-700">
                        {{ p.paymentDate ? (p.paymentDate | date:'dd/MM/yyyy HH:mm') : 'Sin fecha (Pendiente)' }}
                      </p>
                    </div>
                  </div>

                  <!-- Late fee explanation & amounts -->
                  @if (p.status === 'PAGADO_CON_MORA') {
                    <div class="bg-amber-50 p-3 rounded-xl border border-amber-200 text-xs text-amber-900 space-y-1">
                      <p class="font-bold inline-flex items-center gap-1.5">
                        <app-icon name="alert-triangle" class="w-3.5 h-3.5 text-amber-600"></app-icon>
                        <span class="leading-none">Liquidación con mora aplicada:</span>
                      </p>
                      <p class="text-[11px] font-mono">
                        {{ p.daysLateApplied }} días × {{ (p.dailyInterestRateApplied || 0.02) * 100 }}% diario = $ {{ p.interestAmountCalculated | number }} interés
                      </p>
                      <p class="font-bold text-xs pt-1 border-t border-amber-200">
                        Total Abonado: $ {{ p.totalPaidAmount | number:'1.0-0' }}
                      </p>
                    </div>
                  } @else if (p.status === 'PENDIENTE' && p.liveCalculation) {
                    <div class="bg-rose-50 p-3 rounded-xl border border-rose-200 text-xs text-rose-900 space-y-1">
                      <p class="font-bold inline-flex items-center gap-1.5">
                        <app-icon name="alert-circle" class="w-3.5 h-3.5 text-rose-600"></app-icon>
                        <span class="leading-none">Estado de deuda a hoy:</span>
                      </p>
                      <p class="text-[11px]">{{ p.liveCalculation.explanation }}</p>
                      @if (p.liveCalculation.isLate) {
                        <p class="font-black text-rose-950 pt-1 border-t border-rose-200">
                          Total adeudado a hoy: $ {{ p.liveCalculation.totalAmount | number:'1.0-0' }}
                        </p>
                      }
                    </div>
                  }

                  <div class="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                    @if (p.voucherFileUrl) {
                      <a [href]="resolveUrl(p.voucherFileUrl)" target="_blank" class="text-blue-600 font-bold hover:underline inline-flex items-center gap-1.5">
                        <app-icon name="paperclip" class="w-3.5 h-3.5"></app-icon>
                        <span class="leading-none">Ver Comprobante</span>
                      </a>
                    } @else {
                      <span class="text-slate-400 italic">Sin comprobante adjunto</span>
                    }

                    @if (authService.canEdit()) {
                      <button
                        (click)="deletePayment(p)"
                        class="text-slate-400 hover:text-rose-600 transition text-[11px]"
                      >
                        Eliminar
                      </button>
                    }
                  </div>
                </div>
              }
            </div>
          }
        </div>
      }

      <!-- ========================================== -->
      <!-- TAB 3: REPARACIONES Y MANTENIMIENTO -->
      <!-- ========================================== -->
      @if (activeTab === 'repairs') {
        <div class="space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div>
              <p class="text-xs text-slate-500 font-semibold uppercase tracking-wider">Total Acumulado en Reparaciones</p>
              <p class="text-2xl font-black text-slate-900 mt-0.5">
                $ {{ (unit()?.metrics?.totalRepairsCost || 0) | number:'1.0-0' }}
              </p>
            </div>

            @if (authService.canEdit()) {
              <button
                (click)="openCreateRepairModal()"
                class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-1.5"
              >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg>
                Registrar Reparación
              </button>
            }
          </div>

          <!-- Repairs Table -->
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs">
                <thead class="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                  <tr>
                    <th class="py-3 px-4">Fecha</th>
                    <th class="py-3 px-4">Descripción</th>
                    <th class="py-3 px-4 text-right">Costo</th>
                    <th class="py-3 px-4">Observaciones</th>
                    <th class="py-3 px-4 text-center">Adjunto</th>
                    @if (authService.canEdit()) {
                      <th class="py-3 px-4 text-right">Acciones</th>
                    }
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  @for (r of unit()?.repairs; track r.id) {
                    <tr class="hover:bg-slate-50/60 transition">
                      <td class="py-3 px-4 font-mono font-semibold text-slate-700 whitespace-nowrap">{{ r.date | date:'dd/MM/yyyy' }}</td>
                      <td class="py-3 px-4 font-medium text-slate-900">{{ r.description }}</td>
                      <td class="py-3 px-4 font-mono font-bold text-slate-900 text-right whitespace-nowrap">$ {{ r.cost | number:'1.0-0' }}</td>
                      <td class="py-3 px-4 text-slate-500">{{ r.notes || '-' }}</td>
                      <td class="py-3 px-4 text-center">
                        @if (r.receiptFileUrl) {
                          <a [href]="resolveUrl(r.receiptFileUrl)" target="_blank" class="text-blue-600 hover:underline">Ver Factura</a>
                        } @else {
                          <span class="text-slate-400">-</span>
                        }
                      </td>
                      @if (authService.canEdit()) {
                        <td class="py-3 px-4 text-right">
                          <button (click)="deleteRepair(r)" class="text-slate-400 hover:text-rose-600 transition">
                            Eliminar
                          </button>
                        </td>
                      }
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="6" class="py-8 text-center text-slate-400">No hay reparaciones registradas</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      }

      <!-- ========================================== -->
      <!-- TAB 4: RECIBOS GENERADOS -->
      <!-- ========================================== -->
      @if (activeTab === 'receipts') {
        <div class="space-y-6">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-bold text-slate-900">Historial de Recibos Emitidos</h3>
            <button
              (click)="openReceiptGenerator()"
              class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-1.5"
            >
              Generar Nuevo Recibo
            </button>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs">
                <thead class="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                  <tr>
                    <th class="py-3 px-4">N° Recibo</th>
                    <th class="py-3 px-4">Fecha Emisión</th>
                    <th class="py-3 px-4">Período</th>
                    <th class="py-3 px-4">Inquilino</th>
                    <th class="py-3 px-4 text-right">Monto Total</th>
                    <th class="py-3 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  @for (rec of unit()?.receipts; track rec.id) {
                    <tr class="hover:bg-slate-50/60 transition">
                      <td class="py-3 px-4 font-mono font-bold text-blue-700">{{ rec.receiptNumber }}</td>
                      <td class="py-3 px-4 text-slate-600">{{ rec.issueDate | date:'dd/MM/yyyy' }}</td>
                      <td class="py-3 px-4 font-medium text-slate-800">{{ rec.periodMonthYear }}</td>
                      <td class="py-3 px-4 text-slate-700">{{ rec.tenantName }}</td>
                      <td class="py-3 px-4 font-mono font-black text-slate-900 text-right">$ {{ rec.totalAmount | number:'1.0-0' }}</td>
                      <td class="py-3 px-4 text-right">
                        <button
                          (click)="reprintReceipt(rec)"
                          class="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition mr-2"
                        >
                          Ver / Imprimir
                        </button>
                        @if (authService.isAdmin()) {
                          <button (click)="deleteReceipt(rec)" class="text-slate-400 hover:text-rose-600 transition">
                            Eliminar
                          </button>
                        }
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="6" class="py-8 text-center text-slate-400">No se han emitido recibos aún</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      }

      <!-- ========================================== -->
      <!-- TAB 5: HISTORIAL DE INQUILINOS -->
      <!-- ========================================== -->
      @if (activeTab === 'tenants') {
        <div class="space-y-6">
          <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 class="text-base font-bold text-slate-900">Línea de Tiempo de Inquilinos</h3>
            
            <div class="divide-y divide-slate-100">
              <!-- Current Tenant -->
              @if (unit()?.currentTenantName) {
                <div class="py-4 flex items-start gap-4">
                  <div class="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm shrink-0">
                    ACT
                  </div>
                  <div>
                    <div class="flex items-center gap-2">
                      <p class="font-bold text-slate-900 text-sm">{{ unit()?.currentTenantName }}</p>
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Inquilino Actual</span>
                    </div>
                    <p class="text-xs text-slate-500 mt-0.5">
                      Desde: {{ unit()?.rentalStartDate | date:'dd/MM/yyyy' }} • Tel: {{ unit()?.currentTenantPhone || '-' }} • Email: {{ unit()?.currentTenantEmail || '-' }}
                    </p>
                  </div>
                </div>
              }

              <!-- Past Tenants -->
              @for (th of unit()?.tenantHistory; track th.id) {
                <div class="py-4 flex items-start gap-4">
                  <div class="w-9 h-9 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center font-bold text-xs shrink-0">
                    PAS
                  </div>
                  <div>
                    <p class="font-bold text-slate-800 text-sm">{{ th.tenantName }}</p>
                    <p class="text-xs text-slate-500 mt-0.5">
                      Período: {{ th.startDate | date:'dd/MM/yyyy' }} al {{ th.endDate | date:'dd/MM/yyyy' }}
                    </p>
                    @if (th.reasonForLeaving) {
                      <p class="text-xs text-slate-400 mt-1 italic">Motivo de salida: {{ th.reasonForLeaving }}</p>
                    }
                  </div>
                </div>
              } @empty {
                @if (!unit()?.currentTenantName) {
                  <p class="py-4 text-slate-400 text-xs text-center">No hay registro histórico de inquilinos</p>
                }
              }
            </div>
          </div>
        </div>
      }
    </div>

    <!-- Modals -->

    <!-- Modal: Generar / Imprimir Recibo -->
    <app-receipt-modal
      [isOpen]="isReceiptModalOpen"
      [unit]="unit() || undefined"
      [existingReceipt]="selectedReceiptToView()"
      (close)="isReceiptModalOpen = false; selectedReceiptToView.set(null)"
      (receiptGenerated)="onReceiptGenerated($event)"
    ></app-receipt-modal>

    <!-- Modal: Cambiar Inquilino -->
    <app-modal
      [isOpen]="isChangeTenantModalOpen"
      title="Registrar Cambio de Inquilino"
      (close)="isChangeTenantModalOpen = false"
    >
      <form class="space-y-4" (ngSubmit)="saveTenantChange()">
        <p class="text-xs text-slate-500">El inquilino actual será archivado automáticamente en el historial de la unidad.</p>
        
        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Nombre y Apellido Nuevo Inquilino *</label>
          <input
            type="text"
            [(ngModel)]="tenantChangeData.newTenantName"
            name="newTenantName"
            required
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Teléfono</label>
            <input
              type="text"
              [(ngModel)]="tenantChangeData.newTenantPhone"
              name="newTenantPhone"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Email</label>
            <input
              type="email"
              [(ngModel)]="tenantChangeData.newTenantEmail"
              name="newTenantEmail"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Fecha Inicio Nuevo Contrato/Alquiler *</label>
          <input
            type="date"
            [(ngModel)]="tenantChangeData.newRentalStartDate"
            name="newRentalStartDate"
            required
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Motivo de salida del inquilino anterior</label>
          <input
            type="text"
            [(ngModel)]="tenantChangeData.reasonForLeaving"
            name="reasonForLeaving"
            placeholder="Ej. Finalización de contrato, mudanza..."
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        <div class="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button type="button" (click)="isChangeTenantModalOpen = false" class="px-4 py-2 text-sm text-slate-600">Cancelar</button>
          <button type="submit" class="px-5 py-2 bg-blue-600 text-white font-bold rounded-xl text-sm">Guardar Cambio</button>
        </div>
      </form>
    </app-modal>

    <!-- Modal: Cargar Contrato -->
    <app-modal
      [isOpen]="isContractModalOpen"
      title="Cargar Contrato de Alquiler"
      (close)="isContractModalOpen = false"
    >
      <form class="space-y-4" (ngSubmit)="saveContract()">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Monto Inicial *</label>
            <input
              type="number"
              [(ngModel)]="contractFormData.initialRentAmount"
              name="initialRentAmount"
              required
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Monto Vigente</label>
            <input
              type="number"
              [(ngModel)]="contractFormData.currentRentAmount"
              name="currentRentAmount"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Fecha Inicio *</label>
            <input
              type="date"
              [(ngModel)]="contractFormData.startDate"
              name="startDate"
              required
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Fecha Fin *</label>
            <input
              type="date"
              [(ngModel)]="contractFormData.endDate"
              name="endDate"
              required
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Periodicidad Ajuste *</label>
            <select
              [(ngModel)]="contractFormData.adjustmentFrequency"
              name="adjustmentFrequency"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
            >
              <option value="EVERY_3_MONTHS">Cada 3 meses</option>
              <option value="EVERY_4_MONTHS">Cada 4 meses</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Índice Ajuste *</label>
            <select
              [(ngModel)]="contractFormData.adjustmentIndexType"
              name="adjustmentIndexType"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
            >
              <option value="ICL">ICL (BCRA)</option>
              <option value="IPC">IPC (INDEC)</option>
              <option value="MANUAL">Otro / Manual</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Subir Archivo PDF Contrato</label>
          <input
            type="file"
            accept="application/pdf"
            (change)="onContractPdfSelected($event)"
            class="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
        </div>

        <div class="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button type="button" (click)="isContractModalOpen = false" class="px-4 py-2 text-sm text-slate-600">Cancelar</button>
          <button type="submit" class="px-5 py-2 bg-blue-600 text-white font-bold rounded-xl text-sm">Guardar Contrato</button>
        </div>
      </form>
    </app-modal>

    <!-- Modal: Aplicar Ajuste de Alquiler -->
    <app-modal
      [isOpen]="isAdjustmentModalOpen"
      title="Aplicar Ajuste de Alquiler"
      (close)="isAdjustmentModalOpen = false"
    >
      <form class="space-y-4" (ngSubmit)="saveAdjustment()">
        <p class="text-xs text-slate-500">
          Monto actual: <strong class="text-slate-900">$ {{ currentContractToAdjust?.currentRentAmount | number }}</strong>
        </p>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Porcentaje de Aumento (%) *</label>
          <input
            type="number"
            step="0.1"
            [(ngModel)]="adjustmentData.percentage"
            name="percentage"
            (ngModelChange)="onPercentageChange()"
            required
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Nuevo Monto Resultante ($)</label>
          <input
            type="number"
            [(ngModel)]="adjustmentData.newRentAmount"
            name="newRentAmount"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-slate-50"
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Fecha Efectiva del Ajuste</label>
          <input
            type="date"
            [(ngModel)]="adjustmentData.adjustmentDate"
            name="adjustmentDate"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        <div class="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button type="button" (click)="isAdjustmentModalOpen = false" class="px-4 py-2 text-sm text-slate-600">Cancelar</button>
          <button type="submit" class="px-5 py-2 bg-blue-600 text-white font-bold rounded-xl text-sm">Aplicar Ajuste</button>
        </div>
      </form>
    </app-modal>

    <!-- Modal: Registrar Pago / Comprobante -->
    <app-modal
      [isOpen]="isPaymentModalOpen"
      title="Registrar Pago / Subir Comprobante"
      (close)="isPaymentModalOpen = false"
    >
      <form class="space-y-4" (ngSubmit)="savePayment()">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Período (YYYY-MM) *</label>
            <input
              type="text"
              [(ngModel)]="paymentFormData.yearMonth"
              name="yearMonth"
              required
              placeholder="Ej: 2026-08"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Monto Alquiler ($) *</label>
            <input
              type="number"
              [(ngModel)]="paymentFormData.rentAmount"
              name="rentAmount"
              required
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Estado</label>
          <select
            [(ngModel)]="paymentFormData.status"
            name="status"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
          >
            <option value="PAGADO_A_TIEMPO">Pagado a tiempo (Días 1 al 10)</option>
            <option value="PAGADO_CON_MORA">Pagado con mora (Día 11+)</option>
            <option value="PENDIENTE">Pendiente de cobro</option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Fecha de Pago Efectiva</label>
          <input
            type="date"
            [(ngModel)]="paymentFormData.paymentDate"
            name="paymentDate"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Subir Comprobante (PDF o Imagen)</label>
          <input
            type="file"
            accept="application/pdf,image/*"
            (change)="onPaymentFileSelected($event)"
            class="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
        </div>

        <div class="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button type="button" (click)="isPaymentModalOpen = false" class="px-4 py-2 text-sm text-slate-600">Cancelar</button>
          <button type="submit" class="px-5 py-2 bg-blue-600 text-white font-bold rounded-xl text-sm">Registrar Pago</button>
        </div>
      </form>
    </app-modal>

    <!-- Modal: Registrar Reparación -->
    <app-modal
      [isOpen]="isRepairModalOpen"
      title="Registrar Reparación / Mantenimiento"
      (close)="isRepairModalOpen = false"
    >
      <form class="space-y-4" (ngSubmit)="saveRepair()">
        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Descripción del Trabajo *</label>
          <input
            type="text"
            [(ngModel)]="repairFormData.description"
            name="description"
            required
            placeholder="Ej: Cambio de grifería, arreglo de cañería..."
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Costo Total ($) *</label>
            <input
              type="number"
              [(ngModel)]="repairFormData.cost"
              name="cost"
              required
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Fecha *</label>
            <input
              type="date"
              [(ngModel)]="repairFormData.date"
              name="date"
              required
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Observaciones / Factura</label>
          <textarea
            [(ngModel)]="repairFormData.notes"
            name="notes"
            rows="2"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          ></textarea>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Adjuntar Factura/Ticket (PDF o Imagen)</label>
          @if (repairFormData.receiptFileUrl) {
            <div class="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-xl mb-2">
              <div class="flex items-center gap-2 overflow-hidden">
                <app-icon name="paperclip" class="w-4 h-4 text-blue-600 shrink-0"></app-icon>
                <a [href]="resolveUrl(repairFormData.receiptFileUrl)" target="_blank" class="text-xs font-bold text-blue-700 hover:underline truncate">
                  Ver archivo adjunto
                </a>
              </div>
              <button
                type="button"
                (click)="removeRepairFile(repairFileInput)"
                class="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs rounded-lg transition border border-rose-200 flex items-center gap-1 shrink-0 cursor-pointer"
                title="Quitar archivo adjunto"
              >
                <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Eliminar archivo
              </button>
            </div>
          }
          <input
            #repairFileInput
            type="file"
            accept="application/pdf,image/*"
            (change)="onRepairFileSelected($event)"
            class="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
        </div>

        <div class="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button type="button" (click)="isRepairModalOpen = false" class="px-4 py-2 text-sm text-slate-600">Cancelar</button>
          <button type="submit" class="px-5 py-2 bg-blue-600 text-white font-bold rounded-xl text-sm">Guardar Reparación</button>
        </div>
      </form>
    </app-modal>
  `,
})
export class UnitDetailComponent implements OnInit {
  authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private unitsService = inject(UnitsService);
  private contractsService = inject(ContractsService);
  private paymentsService = inject(PaymentsService);
  private repairsService = inject(RepairsService);
  private receiptsService = inject(ReceiptsService);
  private uploadsService = inject(UploadsService);
  private toastService = inject(ToastService);

  unitId = '';
  unit = signal<Unit | null>(null);
  activeTab: 'contracts' | 'payments' | 'repairs' | 'receipts' | 'tenants' = 'contracts';

  // Modals state
  isReceiptModalOpen = false;
  isChangeTenantModalOpen = false;
  isContractModalOpen = false;
  isAdjustmentModalOpen = false;
  isPaymentModalOpen = false;
  isRepairModalOpen = false;

  // Tenant Change
  tenantChangeData = {
    newTenantName: '',
    newTenantPhone: '',
    newTenantEmail: '',
    newRentalStartDate: new Date().toISOString().split('T')[0],
    reasonForLeaving: '',
  };

  // Contract Form
  contractFormData = {
    initialRentAmount: 250000,
    currentRentAmount: 250000,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 2 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    adjustmentFrequency: 'EVERY_3_MONTHS' as AdjustmentFrequency,
    adjustmentIndexType: 'ICL' as AdjustmentIndexType,
    pdfUrl: '',
    pdfOriginalName: '',
  };

  // Adjustment Form
  currentContractToAdjust: Contract | null = null;
  adjustmentData = {
    percentage: 15.0,
    newRentAmount: 0,
    adjustmentDate: new Date().toISOString().split('T')[0],
  };

  // Payment Form
  paymentFormData = {
    yearMonth: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`,
    rentAmount: 250000,
    status: 'PAGADO_A_TIEMPO' as PaymentStatus,
    paymentDate: new Date().toISOString().split('T')[0],
    voucherFileUrl: '',
    voucherOriginalName: '',
  };

  // Repair Form
  repairFormData = {
    description: '',
    cost: 0,
    date: new Date().toISOString().split('T')[0],
    notes: '',
    receiptFileUrl: '',
  };

  ngOnInit() {
    this.unitId = this.route.snapshot.paramMap.get('id') || '';
    if (this.unitId) {
      this.loadUnit();
    }
  }

  loadUnit() {
    this.unitsService.getById(this.unitId).subscribe({
      next: (data) => {
        this.unit.set(data);
        if (data.activeContract) {
          this.paymentFormData.rentAmount = data.activeContract.currentRentAmount;
        }
      },
      error: () => this.toastService.error('Error al cargar la unidad'),
    });
  }

  goBack() {
    const complexId = this.unit()?.complexId;
    if (complexId) {
      this.router.navigate(['/complexes', complexId]);
    } else {
      this.router.navigate(['/complexes']);
    }
  }

  selectedReceiptToView = signal<PaymentReceipt | null>(null);

  openReceiptGenerator() {
    this.selectedReceiptToView.set(null);
    this.isReceiptModalOpen = true;
  }

  onReceiptGenerated(receipt: PaymentReceipt) {
    this.selectedReceiptToView.set(receipt);
    this.loadUnit();
  }

  reprintReceipt(receipt: PaymentReceipt) {
    this.selectedReceiptToView.set(receipt);
    this.isReceiptModalOpen = true;
  }

  // Tenant Change
  openChangeTenantModal() {
    this.tenantChangeData = {
      newTenantName: '',
      newTenantPhone: '',
      newTenantEmail: '',
      newRentalStartDate: new Date().toISOString().split('T')[0],
      reasonForLeaving: '',
    };
    this.isChangeTenantModalOpen = true;
  }

  saveTenantChange() {
    if (!this.tenantChangeData.newTenantName) {
      this.toastService.error('Ingresa el nombre del nuevo inquilino');
      return;
    }

    this.unitsService.changeTenant(this.unitId, this.tenantChangeData).subscribe({
      next: () => {
        this.isChangeTenantModalOpen = false;
        this.toastService.success('Inquilino actualizado e historial guardado');
        this.loadUnit();
      },
      error: (err) => this.toastService.error(err.error?.message || 'Error al cambiar inquilino'),
    });
  }

  // Contract Handlers
  openCreateContractModal() {
    const current = this.unit()?.activeContract;
    this.contractFormData = {
      initialRentAmount: current ? current.currentRentAmount : 250000,
      currentRentAmount: current ? current.currentRentAmount : 250000,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 2 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      adjustmentFrequency: current ? current.adjustmentFrequency : 'EVERY_3_MONTHS',
      adjustmentIndexType: current ? current.adjustmentIndexType : 'ICL',
      pdfUrl: '',
      pdfOriginalName: '',
    };
    this.isContractModalOpen = true;
  }

  onContractPdfSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.uploadsService.uploadFile(file).subscribe({
        next: (res) => {
          this.contractFormData.pdfUrl = res.url;
          this.contractFormData.pdfOriginalName = res.originalName;
          this.toastService.success('PDF subido correctamente');
        },
        error: () => this.toastService.error('Error al subir PDF'),
      });
    }
  }

  saveContract() {
    this.contractsService
      .create({
        ...this.contractFormData,
        unitId: this.unitId,
      })
      .subscribe({
        next: () => {
          this.isContractModalOpen = false;
          this.toastService.success('Contrato guardado correctamente');
          this.loadUnit();
        },
        error: (err) => this.toastService.error(err.error?.message || 'Error al guardar contrato'),
      });
  }

  openApplyAdjustmentModal(contract: Contract) {
    this.currentContractToAdjust = contract;
    this.adjustmentData = {
      percentage: 15.0,
      newRentAmount: Math.round(contract.currentRentAmount * 1.15),
      adjustmentDate: new Date().toISOString().split('T')[0],
    };
    this.isAdjustmentModalOpen = true;
  }

  onPercentageChange() {
    if (this.currentContractToAdjust) {
      this.adjustmentData.newRentAmount = Math.round(
        this.currentContractToAdjust.currentRentAmount * (1 + (this.adjustmentData.percentage || 0) / 100),
      );
    }
  }

  saveAdjustment() {
    if (!this.currentContractToAdjust) return;

    this.contractsService
      .applyAdjustment(this.currentContractToAdjust.id, this.adjustmentData)
      .subscribe({
        next: () => {
          this.isAdjustmentModalOpen = false;
          this.toastService.success('Ajuste de alquiler aplicado exitosamente');
          this.loadUnit();
        },
        error: (err) => this.toastService.error(err.error?.message || 'Error al aplicar ajuste'),
      });
  }

  // Payment Handlers
  openCreatePaymentModal() {
    const active = this.unit()?.activeContract;
    this.paymentFormData = {
      yearMonth: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`,
      rentAmount: active ? active.currentRentAmount : 250000,
      status: 'PAGADO_A_TIEMPO',
      paymentDate: new Date().toISOString().split('T')[0],
      voucherFileUrl: '',
      voucherOriginalName: '',
    };
    this.isPaymentModalOpen = true;
  }

  onPaymentFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.uploadsService.uploadFile(file).subscribe({
        next: (res) => {
          this.paymentFormData.voucherFileUrl = res.url;
          this.paymentFormData.voucherOriginalName = res.originalName;
          this.toastService.success('Comprobante subido');
        },
        error: () => this.toastService.error('Error al subir archivo'),
      });
    }
  }

  savePayment() {
    this.paymentsService
      .create({
        ...this.paymentFormData,
        unitId: this.unitId,
      })
      .subscribe({
        next: () => {
          this.isPaymentModalOpen = false;
          this.toastService.success('Pago registrado');
          this.loadUnit();
        },
        error: (err) => this.toastService.error(err.error?.message || 'Error al registrar pago'),
      });
  }

  deletePayment(payment: PaymentVoucher) {
    if (confirm(`¿Eliminar registro de pago para ${payment.yearMonth}?`)) {
      this.paymentsService.delete(payment.id).subscribe({
        next: () => {
          this.toastService.success('Pago eliminado');
          this.loadUnit();
        },
      });
    }
  }

  // Repair Handlers
  openCreateRepairModal() {
    this.repairFormData = {
      description: '',
      cost: 0,
      date: new Date().toISOString().split('T')[0],
      notes: '',
      receiptFileUrl: '',
    };
    this.isRepairModalOpen = true;
  }

  onRepairFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.uploadsService.uploadFile(file).subscribe({
        next: (res) => {
          this.repairFormData.receiptFileUrl = res.url;
          this.toastService.success('Factura subida');
        },
      });
    }
  }

  removeRepairFile(fileInput?: HTMLInputElement) {
    this.repairFormData.receiptFileUrl = '';
    if (fileInput) {
      fileInput.value = '';
    }
    this.toastService.info('Archivo adjunto eliminado');
  }

  saveRepair() {
    if (!this.repairFormData.description || !this.repairFormData.cost) {
      this.toastService.error('Completa la descripción y el costo');
      return;
    }

    this.repairsService
      .create({
        ...this.repairFormData,
        unitId: this.unitId,
      })
      .subscribe({
        next: () => {
          this.isRepairModalOpen = false;
          this.toastService.success('Reparación registrada');
          this.loadUnit();
        },
        error: (err) => this.toastService.error(err.error?.message || 'Error al registrar reparación'),
      });
  }

  deleteRepair(repair: Repair) {
    if (confirm(`¿Eliminar reparación "${repair.description}"?`)) {
      this.repairsService.delete(repair.id).subscribe({
        next: () => {
          this.toastService.success('Reparación eliminada');
          this.loadUnit();
        },
      });
    }
  }

  deleteReceipt(receipt: PaymentReceipt) {
    if (confirm(`¿Eliminar recibo ${receipt.receiptNumber} del historial?`)) {
      this.receiptsService.delete(receipt.id).subscribe({
        next: () => {
          this.toastService.success('Recibo eliminado');
          this.loadUnit();
        },
      });
    }
  }

  resolveUrl(url?: string | null): string {
    return resolveFileUrl(url);
  }
}
