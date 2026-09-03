import { Component, EventEmitter, Input, Output, inject, signal, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReceiptsService, SettingsService } from '../../core/services/api.services';
import { ToastService } from '../../core/services/toast.service';
import { AgencySettings, PaymentReceipt, ReceiptPreview, Unit } from '../../core/models/models';
import { resolveFileUrl } from '../../core/utils/file-url.util';

@Component({
  selector: 'app-receipt-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    @if (isOpen) {
      <div class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-hidden">
        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[94vh] flex flex-col overflow-hidden border border-slate-200">
          
          <!-- Control Bar (STAYS STICKY AT TOP, hidden on print) -->
          <div class="no-print bg-slate-900 text-white px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0 z-20 border-b border-slate-800">
            <div class="flex items-center gap-3">
              <span class="p-2 bg-blue-600 rounded-xl text-white shadow-sm">
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </span>
              <div>
                <h3 class="font-bold text-sm sm:text-base">
                  {{ (existingReceipt || savedReceipt()) ? ('Recibo Emitido ' + receiptNumber()) : 'Generador de Recibo de Pago' }}
                </h3>
                <p class="text-[11px] text-slate-300">
                  {{ (existingReceipt || savedReceipt()) ? 'Detalle oficial y reimpresión de comprobante' : 'Vista previa y emisión oficial' }}
                </p>
              </div>
            </div>

            <div class="flex items-center gap-2">
              <button
                (click)="printReceipt()"
                class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow transition flex items-center gap-1.5 active:scale-95"
              >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                Imprimir Recibo
              </button>

              @if (existingReceipt || savedReceipt() || isSaved()) {
                <span class="px-3 py-1.5 bg-slate-800 text-slate-200 border border-slate-700 text-xs font-mono font-bold rounded-xl flex items-center gap-1.5 shadow-xs">
                  <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
                  {{ receiptNumber() }}
                </span>
              } @else {
                <button
                  (click)="saveReceipt()"
                  [disabled]="isSaving()"
                  class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow transition flex items-center gap-1.5 disabled:opacity-50 active:scale-95"
                >
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                  </svg>
                  {{ isSaving() ? 'Guardando...' : 'Guardar en Historial' }}
                </button>
              }

              <button
                (click)="onClose()"
                class="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
                title="Cerrar modal"
              >
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Configuration Inputs (STAYS STICKY BELOW HEADER, hidden on print) -->
          <div class="no-print bg-slate-50 border-b border-slate-200 p-3.5 sm:p-5 text-xs shrink-0 z-10">
            <p class="font-bold text-slate-800 mb-2.5 text-xs sm:text-sm">Opciones y conceptos editables del recibo:</p>
            <div class="grid grid-cols-1 md:grid-cols-12 gap-3.5">
              <!-- General Period (narrower, col-span-2) -->
              <div class="md:col-span-2">
                <label class="block font-semibold text-slate-700 mb-1">Período general</label>
                <input
                  type="text"
                  [(ngModel)]="periodInput"
                  (ngModelChange)="recalculate()"
                  placeholder="Ej: Agosto 2026"
                  class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 bg-white shadow-xs"
                />
              </div>

              <!-- Issue Date (narrower, col-span-2) -->
              <div class="md:col-span-2">
                <label class="block font-semibold text-slate-700 mb-1">Fecha de Emisión</label>
                <input
                  type="date"
                  [(ngModel)]="issueDateInput"
                  (ngModelChange)="recalculate()"
                  class="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs focus:ring-2 focus:ring-blue-500 bg-white shadow-xs font-medium"
                />
              </div>

              <!-- Water / Sewage (wider, col-span-4) -->
              <div class="md:col-span-4">
                <label class="block font-semibold text-slate-700 mb-1">Agua / Cloacas / Desagües ($ y período)</label>
                <div class="flex gap-2">
                  <div class="relative w-28 shrink-0">
                    <span class="absolute left-2.5 top-2 text-slate-400 font-bold">$</span>
                    <input
                      type="number"
                      min="0"
                      [(ngModel)]="waterAmount"
                      placeholder="0"
                      class="w-full pl-6 pr-2 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 bg-white shadow-xs font-mono font-bold text-slate-800"
                    />
                  </div>
                  <input
                    type="text"
                    [(ngModel)]="waterPeriod"
                    placeholder="Bimestre X / Período"
                    title="Período de Agua (Bimestral)"
                    class="flex-1 min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 bg-white shadow-xs"
                  />
                </div>
              </div>

              <!-- Taxes & DGR (wider, col-span-4) -->
              <div class="md:col-span-4">
                <label class="block font-semibold text-slate-700 mb-1">Impuestos Munic. y DGR ($ y período)</label>
                <div class="flex gap-2">
                  <div class="relative w-28 shrink-0">
                    <span class="absolute left-2.5 top-2 text-slate-400 font-bold">$</span>
                    <input
                      type="number"
                      min="0"
                      [(ngModel)]="municipalTaxAmount"
                      placeholder="0"
                      class="w-full pl-6 pr-2 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 bg-white shadow-xs font-mono font-bold text-slate-800"
                    />
                  </div>
                  <input
                    type="text"
                    [(ngModel)]="municipalTaxPeriod"
                    placeholder="Período X"
                    title="Período de Impuestos"
                    class="flex-1 min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 bg-white shadow-xs"
                  />
                </div>
              </div>
            </div>

            <div class="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
              <div class="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="blankForHandwriting"
                  [(ngModel)]="leaveBlankForHandwriting"
                  class="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-4 w-4 cursor-pointer"
                />
                <label for="blankForHandwriting" class="text-xs text-slate-700 font-medium cursor-pointer">
                  Dejar campos de fecha/período en blanco para llenar a mano
                </label>
              </div>

              @if (previewData()?.receiptDetails?.isAdjustmentDue) {
                <div class="text-[11px] text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1.5">
                  <span>ℹ️</span>
                  <span>Ajuste ICL (+{{ previewData()?.receiptDetails?.adjustmentPercentage }}%) calculado e incorporado al alquiler mensual ($ {{ (previewData()?.receiptDetails?.adjustedRent || 0) | number:'1.0-0' }})</span>
                </div>
              }
            </div>
          </div>

          <!-- Scrollable Document Area (Only this area scrolls!) -->
          <div class="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-100/70">
            <!-- Printable Receipt Paper -->
            <div
              class="max-w-3xl mx-auto bg-white rounded-xl shadow-md border-2 border-slate-900 p-5 sm:p-7 space-y-4 printable-receipt-area text-slate-900"
              id="printableReceipt"
            >
              
              <!-- 1. Header: Logo & Real Estate Data -->
              <div class="flex items-center justify-between pb-3.5 border-b-2 border-slate-900 gap-3">
                <div class="flex items-center">
                  @if (logoUrlToDisplay) {
                    <img
                      [src]="logoUrlToDisplay"
                      alt="Logo Inmobiliaria"
                      class="h-12 sm:h-14 max-h-16 w-auto max-w-[220px] object-contain shrink-0"
                      (error)="onLogoError()"
                    />
                  } @else {
                    <div class="w-12 h-12 bg-slate-900 text-white rounded-xl flex items-center justify-center font-black text-xl shadow shrink-0">
                      {{ (agency()?.agencyName || 'INM').substring(0, 3).toUpperCase() }}
                    </div>
                  }
                </div>

                <!-- Receipt Number Badge -->
                <div class="text-right shrink-0">
                  <span class="inline-block px-2.5 py-0.5 bg-slate-100 border border-slate-300 rounded-lg text-xs font-mono font-bold text-slate-800">
                    {{ receiptNumber() }}
                  </span>
                  <div class="mt-1 text-xs text-slate-600">
                    <strong>Fecha:</strong> 
                    @if (leaveBlankForHandwriting) {
                      <span class="inline-block border-b border-slate-400 w-24 ml-1"></span>
                    } @else {
                      <span class="ml-1 font-semibold text-slate-800">{{ formattedIssueDate }}</span>
                    }
                  </div>
                </div>
              </div>

              <!-- 2. Identification Block: Tenant & Address with Unit Number -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-slate-100/80 p-3 rounded-xl border border-slate-200 text-xs">
                <div>
                  <p class="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Inquilino / Locatario</p>
                  <p class="text-xs sm:text-sm font-bold text-slate-900 mt-0.5">{{ (savedReceipt() ? savedReceipt()?.tenantName : (existingReceipt ? existingReceipt.tenantName : unit?.currentTenantName)) || 'Inquilino no especificado' }}</p>
                  @if (unit?.currentTenantPhone) {
                    <p class="text-slate-600 text-[11px] mt-0.5">Tel: {{ unit?.currentTenantPhone }}</p>
                  }
                </div>

                <div>
                  <p class="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Inmueble / Unidad Alquilable</p>
                  <p class="text-xs sm:text-sm font-bold text-slate-900 mt-0.5">
                    {{ (savedReceipt() ? savedReceipt()?.propertyAddress : (existingReceipt ? existingReceipt.propertyAddress : (unit?.complex?.address + ' — ' + unit?.identifier))) }}
                  </p>
                  <p class="text-slate-600 text-[11px] mt-0.5">Complejo: {{ unit?.complex?.alias || '' }}</p>
                </div>
              </div>

              <!-- Period Block -->
              <div class="flex items-center justify-between bg-slate-100 p-2.5 rounded-lg border border-slate-200 text-xs">
                <span class="font-bold text-slate-800">Período abonado:</span>
                @if (leaveBlankForHandwriting) {
                  <span class="inline-block border-b border-slate-400 w-44 text-center text-slate-400 font-mono text-[10px]">
                    ___________________________
                  </span>
                } @else {
                  <span class="font-black text-xs sm:text-sm text-slate-900 uppercase">{{ periodInput || previewData()?.receiptDetails?.periodMonthYear }}</span>
                }
              </div>

              <!-- 3. Concepts Breakdown Table -->
              <div class="overflow-x-auto">
                <table class="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr class="border-b-2 border-slate-300 text-slate-700 font-bold">
                      <th class="py-2.5">Concepto</th>
                      <th class="py-2.5 text-center">Detalle / %</th>
                      <th class="py-2.5 text-right">Importe</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-200">
                    <!-- 1. Alquiler Mensual (con cálculo de ajuste ya incorporado) -->
                    <tr>
                      <td class="py-2.5 font-medium text-slate-900">
                        Alquiler mensual
                      </td>
                      <td class="py-2.5 text-center text-slate-600 font-mono">
                        Base
                      </td>
                      <td class="py-2.5 text-right font-mono font-semibold text-slate-900">
                        $ {{ (previewData()?.receiptDetails?.adjustedRent || previewData()?.receiptDetails?.baseRentAmount || 0) | number:'1.0-0' }}
                      </td>
                    </tr>

                    <!-- 2. Agua, cloacas y desagües pluviales -->
                    <tr>
                      <td class="py-2.5 font-medium text-slate-900">
                        Agua, cloacas y desagües pluviales
                        <span class="text-slate-400 font-normal text-[11px] ml-1.5">
                          — período {{ getWaterPeriodDisplay() }}
                        </span>
                      </td>
                      <td class="py-2.5 text-center text-slate-600 font-mono">
                        Servicios
                      </td>
                      <td class="py-2.5 text-right font-mono font-semibold text-slate-900">
                        $ {{ (waterAmount || 0) | number:'1.0-0' }}
                      </td>
                    </tr>

                    <!-- 3. Impuestos municipales y DGR -->
                    <tr>
                      <td class="py-2.5 font-medium text-slate-900">
                        Impuestos municipales y DGR
                        <span class="text-slate-400 font-normal text-[11px] ml-1.5">
                          — período {{ getMunicipalTaxPeriodDisplay() }}
                        </span>
                      </td>
                      <td class="py-2.5 text-center text-slate-600 font-mono">
                        Impuestos
                      </td>
                      <td class="py-2.5 text-right font-mono font-semibold text-slate-900">
                        $ {{ (municipalTaxAmount || 0) | number:'1.0-0' }}
                      </td>
                    </tr>

                    <!-- 4. Interés por mora si pagó después del día 10 -->
                    @if (previewData()?.receiptDetails?.isLate) {
                      <tr class="bg-slate-50">
                        <td class="py-2.5 font-medium text-slate-900">
                          Interés por pago fuera de término (Mora)
                          <span class="block text-[10px] text-slate-600 font-normal">
                            Vencimiento legal: día 10. Conteo: {{ previewData()?.receiptDetails?.daysLate }} días acumulados (del día 1 al {{ previewData()?.receiptDetails?.daysLate }} inclusivo).
                          </span>
                        </td>
                        <td class="py-2.5 text-center text-slate-700 font-bold font-mono">
                          {{ previewData()?.receiptDetails?.daysLate }} días × {{ (previewData()?.receiptDetails?.dailyInterestRate || 0.02) * 100 }}% = {{ ((previewData()?.receiptDetails?.daysLate || 0) * (previewData()?.receiptDetails?.dailyInterestRate || 0.02) * 100) | number:'1.1-2' }}%
                        </td>
                        <td class="py-2.5 text-right font-mono font-bold text-slate-900">
                          $ {{ (previewData()?.receiptDetails?.interestAmount || 0) | number:'1.0-0' }}
                        </td>
                      </tr>
                    }
                  </tbody>
                  <tfoot>
                    <tr class="border-t-2 border-slate-800">
                      <th class="pt-3.5 text-xs sm:text-sm font-black uppercase text-slate-900" colspan="2">
                        Total Liquidado a Pagar
                      </th>
                      <th class="pt-3.5 text-right font-mono text-base sm:text-lg font-black text-slate-950">
                        $ {{ calculatedTotal | number:'1.0-0' }}
                      </th>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <!-- 4. Signatures / Stamp Section -->
              <div class="pt-12 pb-2 flex justify-end">
                <div class="w-56 sm:w-64 border-t-2 border-slate-800 pt-1.5 text-center text-xs text-slate-700">
                  <p class="text-xs text-slate-600 font-medium">Firma y Sello</p>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class ReceiptModalComponent implements OnInit, OnChanges {
  @Input() isOpen = false;
  @Input() unit?: Unit;
  @Input() existingReceipt?: PaymentReceipt | null;
  @Output() close = new EventEmitter<void>();
  @Output() receiptGenerated = new EventEmitter<PaymentReceipt>();

  private receiptsService = inject(ReceiptsService);
  private settingsService = inject(SettingsService);
  private toastService = inject(ToastService);

  agency = signal<AgencySettings | null>(null);
  previewData = signal<ReceiptPreview | null>(null);
  receiptNumber = signal<string>('');
  savedReceipt = signal<PaymentReceipt | null>(null);
  logoDataUrl = signal<string | null>(null);
  logoFailed = signal(false);
  logoFallbackTried = signal(false);
  isSaving = signal(false);
  isSaved = signal(false);

  get logoUrlToDisplay(): string | null {
    if (this.logoFailed()) return null;
    const direct = this.logoDataUrl();
    if (direct) return direct;
    const raw = this.agency()?.logoUrl;
    if (raw && !this.logoFallbackTried()) {
      return this.getLogoUrl(raw);
    }
    return '/assets/logo.png';
  }

  onLogoError() {
    if (!this.logoFallbackTried()) {
      this.logoFallbackTried.set(true);
      this.logoDataUrl.set('/assets/logo.png');
    } else {
      this.logoFailed.set(true);
    }
  }

  periodInput = '';
  issueDateInput = new Date().toISOString().split('T')[0];
  leaveBlankForHandwriting = false;

  waterAmount: number | null = null;
  waterPeriod = '';
  municipalTaxAmount: number | null = null;
  municipalTaxPeriod = '';

  get formattedIssueDate(): string {
    if (this.leaveBlankForHandwriting) {
      return '';
    }
    const dateStr = this.issueDateInput || this.previewData()?.receiptDetails?.issueDate;
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
  }

  get calculatedTotal(): number {
    if (this.savedReceipt()) {
      return this.savedReceipt()!.totalAmount;
    }
    if (this.existingReceipt) {
      return this.existingReceipt.totalAmount;
    }
    const rent = this.previewData()?.receiptDetails?.adjustedRent || this.previewData()?.receiptDetails?.baseRentAmount || 0;
    const water = Number(this.waterAmount) || 0;
    const taxes = Number(this.municipalTaxAmount) || 0;
    const mora = this.previewData()?.receiptDetails?.interestAmount || 0;
    return rent + water + taxes + mora;
  }

  getWaterPeriodDisplay(): string {
    if (this.leaveBlankForHandwriting) {
      return '___________';
    }
    return this.waterPeriod || this.periodInput || this.previewData()?.receiptDetails?.periodMonthYear || '';
  }

  getMunicipalTaxPeriodDisplay(): string {
    if (this.leaveBlankForHandwriting) {
      return '___________';
    }
    return this.municipalTaxPeriod || this.periodInput || this.previewData()?.receiptDetails?.periodMonthYear || '';
  }

  ngOnInit() {
    this.initModalData();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['isOpen']) {
      if (changes['isOpen'].currentValue === true) {
        this.logoFailed.set(false);
        this.logoFallbackTried.set(false);
        if (this.existingReceipt) {
          this.savedReceipt.set(null);
          this.loadExistingReceipt(this.existingReceipt);
        } else {
          this.savedReceipt.set(null);
          this.isSaved.set(false);
          this.receiptNumber.set('');
          this.loadAgencyAndPreview();
        }
      } else {
        this.savedReceipt.set(null);
      }
      return;
    }

    if (changes['existingReceipt']) {
      if (this.existingReceipt) {
        this.savedReceipt.set(null);
        this.loadExistingReceipt(this.existingReceipt);
      }
      return;
    }

    if (changes['unit']) {
      // If a receipt was already saved in this session or we are viewing an existing one,
      // DO NOT reset or re-query next correlative when unit reloads in background!
      if (this.savedReceipt()) {
        return;
      }
      if (this.existingReceipt) {
        return;
      }
      if (this.isSaved()) {
        return;
      }
      this.loadAgencyAndPreview();
    }
  }

  private initModalData() {
    if (this.existingReceipt) {
      this.loadExistingReceipt(this.existingReceipt);
    } else {
      this.isSaved.set(false);
      this.receiptNumber.set('');
      this.loadAgencyAndPreview();
    }
  }

  private loadExistingReceipt(receipt: PaymentReceipt) {
    this.receiptNumber.set(receipt.receiptNumber);
    this.isSaved.set(true);
    this.periodInput = receipt.periodMonthYear || '';
    this.issueDateInput = receipt.issueDate ? receipt.issueDate.split('T')[0] : new Date().toISOString().split('T')[0];

    if (receipt.customManualFields) {
      try {
        const custom = JSON.parse(receipt.customManualFields);
        this.waterAmount = custom.waterAmount !== undefined && custom.waterAmount !== null ? custom.waterAmount : null;
        this.waterPeriod = custom.waterPeriod || '';
        this.municipalTaxAmount = custom.municipalTaxAmount !== undefined && custom.municipalTaxAmount !== null ? custom.municipalTaxAmount : null;
        this.municipalTaxPeriod = custom.municipalTaxPeriod || '';
        this.leaveBlankForHandwriting = !!custom.leaveBlankForHandwriting;
      } catch {
        this.waterAmount = null;
        this.waterPeriod = '';
        this.municipalTaxAmount = null;
        this.municipalTaxPeriod = '';
        this.leaveBlankForHandwriting = false;
      }
    } else {
      this.waterAmount = null;
      this.waterPeriod = '';
      this.municipalTaxAmount = null;
      this.municipalTaxPeriod = '';
      this.leaveBlankForHandwriting = false;
    }

    this.settingsService.getSettings().subscribe({
      next: (data) => {
        this.agency.set(data);
        if (data.logoUrl) {
          this.convertLogoToBase64(data.logoUrl);
        }
      },
    });

    const monthlyRent = receipt.baseRentAmount || 0;
    const adjustedRent = monthlyRent + (receipt.adjustmentAmount || 0);

    this.previewData.set({
      agency: this.agency() || (receipt.agency as any) || null,
      unit: {
        id: this.unit?.id || receipt.unitId,
        identifier: receipt.unitIdentifier || this.unit?.identifier || '',
        complexAlias: this.unit?.complex?.alias || '',
        complexAddress: this.unit?.complex?.address || '',
        formattedAddress: receipt.propertyAddress || `${this.unit?.complex?.address || ''} — ${receipt.unitIdentifier || ''}`,
        currentTenantName: receipt.tenantName || 'Inquilino no especificado',
        currentTenantPhone: this.unit?.currentTenantPhone,
        currentTenantEmail: this.unit?.currentTenantEmail,
      },
      contract: null,
      receiptDetails: {
        receiptNumber: receipt.receiptNumber,
        periodMonthYear: receipt.periodMonthYear,
        issueDate: this.issueDateInput,
        baseRentAmount: receipt.baseRentAmount,
        previousRentAmount: receipt.previousRentAmount || receipt.baseRentAmount,
        isAdjustmentDue: (receipt.adjustmentAmount || 0) > 0,
        adjustmentPercentage: receipt.adjustmentPercentage || 0,
        adjustmentAmount: receipt.adjustmentAmount || 0,
        adjustedRent: adjustedRent,
        isLate: (receipt.daysLate || 0) > 0,
        daysLate: receipt.daysLate || 0,
        dailyInterestRate: receipt.dailyInterestRate || 0.02,
        interestAmount: receipt.interestAmount || 0,
        totalAmount: receipt.totalAmount,
      },
    });
  }

  loadAgencyAndPreview() {
    if (!this.unit) return;

    this.settingsService.getSettings().subscribe({
      next: (data) => {
        this.agency.set(data);
        if (data.logoUrl) {
          this.convertLogoToBase64(data.logoUrl);
        }
      },
    });

    this.recalculate();
  }

  recalculate() {
    if (this.existingReceipt || this.savedReceipt() || this.isSaved()) return;
    if (!this.unit) return;

    this.receiptsService
      .preview({
        unitId: this.unit.id,
        periodMonthYear: this.periodInput,
        issueDate: this.issueDateInput,
      })
      .subscribe({
        next: (preview) => {
          this.previewData.set(preview);
          if (preview.receiptDetails?.receiptNumber && !this.isSaved()) {
            this.receiptNumber.set(preview.receiptDetails.receiptNumber);
          }
          if (preview.agency) {
            this.agency.set(preview.agency);
            if (preview.agency.logoUrl) {
              this.convertLogoToBase64(preview.agency.logoUrl);
            }
          }
          if (!this.periodInput) {
            this.periodInput = preview.receiptDetails.periodMonthYear;
          }
        },
      });
  }

  private convertLogoToBase64(url?: string | null) {
    const targetUrl = url || '/assets/logo.png';
    this.logoFailed.set(false);

    if (targetUrl.startsWith('data:')) {
      this.logoDataUrl.set(targetUrl);
      return;
    }

    const fullUrl = resolveFileUrl(targetUrl);
    if (!fullUrl) {
      this.logoDataUrl.set('/assets/logo.png');
      return;
    }

    fetch(fullUrl)
      .then((res) => {
        if (!res.ok) throw new Error('Fetch failed');
        return res.blob();
      })
      .then((blob) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            this.logoDataUrl.set(reader.result);
          }
        };
        reader.readAsDataURL(blob);
      })
      .catch(() => {
        if (targetUrl !== '/assets/logo.png') {
          this.convertLogoToBase64('/assets/logo.png');
        } else {
          this.logoDataUrl.set('/assets/logo.png');
        }
      });
  }

  saveReceipt(andPrint = false) {
    if (!this.unit || !this.previewData() || this.existingReceipt || this.savedReceipt() || this.isSaved()) return;

    this.isSaving.set(true);
    const prev = this.previewData()!.receiptDetails;
    const monthlyRent = prev.adjustedRent || prev.baseRentAmount || 0;
    const total = this.calculatedTotal;

    this.receiptsService
      .generate({
        unitId: this.unit.id,
        periodMonthYear: this.periodInput || prev.periodMonthYear,
        issueDate: this.issueDateInput,
        tenantName: this.unit.currentTenantName || 'Locatario',
        propertyAddress: `${this.unit.complex?.address} — ${this.unit.identifier}`,
        unitIdentifier: this.unit.identifier,
        baseRentAmount: monthlyRent,
        previousRentAmount: prev.previousRentAmount,
        adjustmentPercentage: prev.adjustmentPercentage,
        adjustmentAmount: prev.adjustmentAmount,
        daysLate: prev.daysLate,
        dailyInterestRate: prev.dailyInterestRate,
        interestAmount: prev.interestAmount,
        totalAmount: total,
        customManualFields: JSON.stringify({
          waterAmount: Number(this.waterAmount) || 0,
          waterPeriod: this.getWaterPeriodDisplay(),
          municipalTaxAmount: Number(this.municipalTaxAmount) || 0,
          municipalTaxPeriod: this.getMunicipalTaxPeriodDisplay(),
          leaveBlankForHandwriting: this.leaveBlankForHandwriting,
        }),
      })
      .subscribe({
        next: (receipt) => {
          this.isSaving.set(false);
          this.isSaved.set(true);
          this.savedReceipt.set(receipt);
          this.receiptNumber.set(receipt.receiptNumber);
          this.loadExistingReceipt(receipt);
          this.toastService.success(`Recibo ${receipt.receiptNumber} guardado en el historial y estado de pago actualizado`);
          this.receiptGenerated.emit(receipt);
          if (andPrint) {
            this.executePrint();
          }
        },
        error: (err) => {
          this.isSaving.set(false);
          this.toastService.error(err.error?.message || 'Error al registrar el recibo');
        },
      });
  }

  printReceipt() {
    if (!this.isSaved() && !this.existingReceipt && !this.savedReceipt()) {
      this.saveReceipt(true);
    } else {
      this.executePrint();
    }
  }

  private executePrint() {
    const ag = this.agency();
    const prev = this.previewData();
    const details = prev?.receiptDetails;
    const currentRec = this.savedReceipt() || this.existingReceipt;
    const u = currentRec
      ? {
          ...this.unit,
          currentTenantName: currentRec.tenantName,
          currentTenantPhone: this.unit?.currentTenantPhone,
          complex: this.unit?.complex,
          identifier: currentRec.unitIdentifier,
        }
      : this.unit;
    const recNum = this.receiptNumber() || currentRec?.receiptNumber || 'REC-PROVISORIO';
    const logo = this.logoUrlToDisplay;

    const formatArs = (num?: number | null) => {
      if (num === null || num === undefined) return '0';
      return new Intl.NumberFormat('es-AR', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(num);
    };

    const issueDateFormatted = this.leaveBlankForHandwriting
      ? '____________________'
      : this.formattedIssueDate;

    const periodFormatted = this.leaveBlankForHandwriting
      ? '____________________'
      : (this.periodInput || details?.periodMonthYear || '');

    const monthlyRent = details?.adjustedRent || details?.baseRentAmount || 0;
    const waterAmt = Number(this.waterAmount) || 0;
    const taxesAmt = Number(this.municipalTaxAmount) || 0;
    const totalToPay = this.calculatedTotal;

    const waterPeriodFormatted = this.getWaterPeriodDisplay();
    const municipalTaxPeriodFormatted = this.getMunicipalTaxPeriodDisplay();

    // Logo element HTML
    let logoHtml = '';
    if (logo) {
      logoHtml = `<img src="${logo}" alt="Logo" class="agency-logo" />`;
    } else {
      logoHtml = `<div style="width:48px;height:48px;background:#0f172a;color:#fff;border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:16px;">
        ${(ag?.agencyName || 'INM').substring(0, 3).toUpperCase()}
      </div>`;
    }

    // Mora row HTML
    let moraRowHtml = '';
    if (details?.isLate) {
      const dailyRatePct = (details.dailyInterestRate || 0.02) * 100;
      const totalMoraPct = (details.daysLate || 0) * dailyRatePct;
      moraRowHtml = `
        <tr style="background: #f8fafc;">
          <td>
            <div class="concept-title" style="color: #0f172a;">Interés por pago fuera de término (Mora)</div>
            <div class="concept-sub" style="color: #475569;">Vencimiento legal: día 10. Conteo: ${details.daysLate} días acumulados (del día 1 al ${details.daysLate} inclusivo).</div>
          </td>
          <td class="text-center font-mono font-bold" style="color: #0f172a;">${details.daysLate} días × ${dailyRatePct}% = ${totalMoraPct.toFixed(1)}%</td>
          <td class="text-right font-mono font-bold" style="color: #0f172a;">$ ${formatArs(details.interestAmount)}</td>
        </tr>
      `;
    }

    const printContent = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Recibo ${recNum}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 10mm 12mm 10mm 12mm;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    }
    html, body {
      background: #ffffff;
      color: #0f172a;
      width: 100%;
      height: 100%;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .receipt-wrapper {
      width: 100%;
      height: 100%;
      box-sizing: border-box;
      padding: 0;
      margin: 0 auto;
    }
    .receipt-container {
      width: 100%;
      height: 268mm;
      max-height: 268mm;
      padding: 20px 24px;
      border: 2px solid #0f172a;
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      box-sizing: border-box;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 12px;
      border-bottom: 2px solid #0f172a;
    }
    .agency-info {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .agency-logo {
      height: 54px;
      max-height: 60px;
      max-width: 220px;
      object-fit: contain;
    }
    .receipt-badge {
      text-align: right;
      flex-shrink: 0;
    }
    .badge-number {
      display: inline-block;
      padding: 3px 8px;
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      font-family: monospace;
      font-weight: bold;
      font-size: 12px;
      color: #0f172a;
    }
    .badge-date {
      font-size: 11px;
      color: #475569;
      margin-top: 3px;
    }
    .id-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      background: #f8fafc;
      padding: 10px 14px;
      border-radius: 8px;
      border: 1px solid #e2e8f0;
      margin-top: 10px;
    }
    .id-label {
      font-size: 9px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #64748b;
    }
    .id-value {
      font-size: 13px;
      font-weight: 700;
      color: #0f172a;
      margin-top: 1px;
    }
    .id-sub {
      font-size: 10px;
      color: #64748b;
      margin-top: 1px;
    }
    .period-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #f1f5f9;
      border: 1px solid #e2e8f0;
      padding: 8px 12px;
      border-radius: 6px;
      margin-top: 8px;
      font-size: 12px;
    }
    .period-title {
      font-weight: 700;
      color: #0f172a;
    }
    .period-value {
      font-weight: 900;
      font-size: 13px;
      text-transform: uppercase;
      color: #0f172a;
    }
    .table-section {
      margin-top: 10px;
      flex: 1;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
    }
    th {
      padding: 8px 6px;
      text-align: left;
      border-bottom: 2px solid #cbd5e1;
      color: #334155;
      font-weight: 700;
    }
    td {
      padding: 9px 6px;
      border-bottom: 1px solid #e2e8f0;
    }
    .concept-title {
      font-weight: 600;
      color: #0f172a;
    }
    .concept-sub {
      font-size: 10px;
      color: #64748b;
      margin-top: 1px;
    }
    .text-center { text-align: center; }
    .text-right { text-align: right; }
    .font-mono { font-family: monospace; }
    .font-bold { font-weight: bold; }
    .highlight-row { background: #f8fafc; }
    .mora-row { background: #f8fafc; }
    .bottom-section {
      margin-top: auto;
    }
    .totals-box {
      border-top: 2px solid #0f172a;
      padding: 12px 6px 4px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .totals-label {
      font-size: 14px;
      font-weight: 900;
      text-transform: uppercase;
      color: #0f172a;
    }
    .totals-amount {
      font-size: 20px;
      font-weight: 900;
      font-family: monospace;
      color: #0f172a;
    }
    .signature-area {
      display: flex;
      justify-content: flex-end;
      margin-top: 55px;
      margin-bottom: 20px;
    }
    .signature-box {
      width: 220px;
      border-top: 2px solid #0f172a;
      padding-top: 6px;
      text-align: center;
      font-size: 11px;
    }
    .signature-sub {
      font-size: 11px;
      font-weight: 600;
      color: #334155;
    }
  </style>
</head>
<body>
  <div class="receipt-wrapper">
    <div class="receipt-container">
      
      <!-- Top Section -->
      <div>
        <div class="header">
          <div class="agency-info">
            ${logoHtml}
          </div>
          <div class="receipt-badge">
            <div class="badge-number">${recNum}</div>
            <div class="badge-date"><strong>Fecha:</strong> ${issueDateFormatted}</div>
          </div>
        </div>

        <div class="id-grid">
          <div>
            <div class="id-label">Inquilino / Locatario</div>
            <div class="id-value">${u?.currentTenantName || 'Inquilino no especificado'}</div>
            ${u?.currentTenantPhone ? `<div class="id-sub">Tel: ${u.currentTenantPhone}</div>` : ''}
          </div>
          <div>
            <div class="id-label">Inmueble / Unidad Alquilable</div>
            <div class="id-value">${u?.complex?.address || ''} — <strong>${u?.identifier || ''}</strong></div>
            <div class="id-sub">Complejo: ${u?.complex?.alias || ''}</div>
          </div>
        </div>

        <div class="period-bar">
          <span class="period-title">Período abonado:</span>
          <span class="period-value">${periodFormatted}</span>
        </div>
      </div>

      <!-- Middle: Table Items -->
      <div class="table-section">
        <table>
          <thead>
            <tr>
              <th style="width: 55%;">Concepto</th>
              <th style="width: 25%;" class="text-center">Detalle / %</th>
              <th style="width: 20%;" class="text-right">Importe</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <div class="concept-title">Alquiler mensual</div>
              </td>
              <td class="text-center font-mono">Base</td>
              <td class="text-right font-mono font-bold">$ ${formatArs(monthlyRent)}</td>
            </tr>
            <tr>
              <td>
                <div class="concept-title">
                  Agua, cloacas y desagües pluviales
                  <span style="color: #64748b; font-weight: normal; font-size: 11px;"> — período ${waterPeriodFormatted}</span>
                </div>
              </td>
              <td class="text-center font-mono">Servicios</td>
              <td class="text-right font-mono font-bold">$ ${formatArs(waterAmt)}</td>
            </tr>
            <tr>
              <td>
                <div class="concept-title">
                  Impuestos municipales y DGR
                  <span style="color: #64748b; font-weight: normal; font-size: 11px;"> — período ${municipalTaxPeriodFormatted}</span>
                </div>
              </td>
              <td class="text-center font-mono">Impuestos</td>
              <td class="text-right font-mono font-bold">$ ${formatArs(taxesAmt)}</td>
            </tr>
            ${moraRowHtml}
          </tbody>
        </table>
      </div>

      <!-- Bottom Section: Totals, Signature & Stamp -->
      <div class="bottom-section">
        <div class="totals-box">
          <span class="totals-label">Total Liquidado a Pagar</span>
          <span class="totals-amount">$ ${formatArs(totalToPay)}</span>
        </div>

        <div class="signature-area">
          <div class="signature-box">
            <div class="signature-sub">Firma y Sello</div>
          </div>
        </div>
      </div>

    </div>
  </div>
</body>
</html>
    `;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(printContent);
      doc.close();

      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setTimeout(() => {
          document.body.removeChild(iframe);
        }, 1500);
      }, 300);
    }
  }

  getLogoUrl(url?: string | null): string {
    return resolveFileUrl(url);
  }

  onClose() {
    this.close.emit();
  }
}
