import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SettingsService, IndicesService, UploadsService } from '../../core/services/api.services';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { ModalComponent } from '../../shared/components/modal.component';
import { AgencySettings, HistoricalIndex, AdjustmentIndexType } from '../../core/models/models';
import { resolveFileUrl } from '../../core/utils/file-url.util';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Configuración del Sistema</h1>
        <p class="text-sm text-slate-500 mt-1">Configura los datos de tu inmobiliaria, logo para recibos, tasa de interés y tabla de índices</p>
      </div>

      <!-- Agency Profile Card -->
      <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
        <h2 class="text-lg font-bold text-slate-900 pb-3 border-b border-slate-100">
          Datos de la Inmobiliaria (Encabezado de Recibos)
        </h2>

        <form class="space-y-4" (ngSubmit)="saveSettings()">
          <!-- Logo Upload Section -->
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase mb-2">Logo de la Inmobiliaria</label>
            <div class="flex items-center gap-6">
              @if (formData.logoUrl || settings()?.logoUrl) {
                <div class="p-2 border border-slate-200 rounded-xl bg-slate-50">
                  <img [src]="resolveUrl(formData.logoUrl || settings()?.logoUrl)" alt="Logo" class="h-16 max-h-20 w-auto max-w-[200px] object-contain" />
                </div>
              } @else {
                <div class="w-16 h-16 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 font-bold text-xs">
                  Sin Logo
                </div>
              }

              <div>
                <input
                  type="file"
                  accept="image/*"
                  (change)="onLogoSelected($event)"
                  class="text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                />
                <p class="text-[11px] text-slate-400 mt-1">PNG, JPG o WEBP (recomendado fondo transparente, max 5MB)</p>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Nombre / Razón Social *</label>
              <input
                type="text"
                [(ngModel)]="formData.agencyName"
                name="agencyName"
                required
                class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">CUIT *</label>
              <input
                type="text"
                [(ngModel)]="formData.cuit"
                name="cuit"
                required
                placeholder="30-71234567-8"
                class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Dirección Comercial</label>
              <input
                type="text"
                [(ngModel)]="formData.address"
                name="address"
                class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Teléfono</label>
              <input
                type="text"
                [(ngModel)]="formData.phone"
                name="phone"
                class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Email de Contacto</label>
              <input
                type="email"
                [(ngModel)]="formData.email"
                name="email"
                class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">
                Tasa de Interés Diario por Mora (% por día) *
              </label>
              <div class="relative">
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  [(ngModel)]="dailyInterestRatePercent"
                  name="dailyInterestRatePercent"
                  required
                  placeholder="Ej: 2"
                  class="w-full rounded-xl border border-slate-300 pl-3.5 pr-20 py-2 text-sm font-semibold focus:ring-2 focus:ring-blue-500"
                />
                <span class="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md pointer-events-none">
                  % diario
                </span>
              </div>
              <p class="text-[11px] text-slate-500 mt-1">
                Ingresa el porcentaje directo (ej. <strong>2</strong> para un 2% diario). Se aplica acumulativo a partir del día 11.
              </p>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">
                Días de Anticipación para Alerta de Fin de Contrato
              </label>
              <input
                type="number"
                min="1"
                max="180"
                [(ngModel)]="formData.alertExpiringDaysThreshold"
                name="alertExpiringDaysThreshold"
                class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div class="flex justify-end pt-4 border-t border-slate-100">
            <button
              type="submit"
              [disabled]="isSaving()"
              class="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm shadow transition disabled:opacity-50"
            >
              {{ isSaving() ? 'Guardando...' : 'Guardar Configuración' }}
            </button>
          </div>
        </form>
      </div>

      <!-- Historical Indices Table (ICL / IPC) -->
      <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h2 class="text-lg font-bold text-slate-900">Tabla Histórica de Índices de Ajuste (ICL / IPC)</h2>
            <p class="text-xs text-slate-500">Valores mensuales utilizados para calcular los aumentos automáticos de los contratos</p>
          </div>

          @if (authService.canEdit()) {
            <button
              (click)="openAddIndexModal()"
              class="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl shadow transition"
            >
              + Agregar Índice Mensual
            </button>
          }
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
              <tr>
                <th class="py-3 px-4">Tipo de Índice</th>
                <th class="py-3 px-4">Período (Mes)</th>
                <th class="py-3 px-4 text-right">Valor / Variación (%)</th>
                <th class="py-3 px-4">Observaciones / Fuente</th>
                @if (authService.isAdmin()) {
                  <th class="py-3 px-4 text-right">Acciones</th>
                }
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (idx of indices(); track idx.id) {
                <tr class="hover:bg-slate-50/60 transition">
                  <td class="py-2.5 px-4 font-bold text-slate-900">
                    <span class="px-2 py-0.5 rounded font-mono text-[11px]" [ngClass]="idx.indexType === 'ICL' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'">
                      {{ idx.indexType }}
                    </span>
                  </td>
                  <td class="py-2.5 px-4 font-mono font-semibold text-slate-800">{{ idx.yearMonth }}</td>
                  <td class="py-2.5 px-4 font-mono font-bold text-slate-900 text-right">{{ idx.value }}%</td>
                  <td class="py-2.5 px-4 text-slate-500">{{ idx.notes || '-' }}</td>
                  @if (authService.isAdmin()) {
                    <td class="py-2.5 px-4 text-right">
                      <button (click)="deleteIndex(idx)" class="text-slate-400 hover:text-rose-600 transition">
                        Eliminar
                      </button>
                    </td>
                  }
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="py-6 text-center text-slate-400">No hay índices cargados</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal: Agregar Índice -->
    <app-modal
      [isOpen]="isIndexModalOpen"
      title="Cargar Nuevo Índice de Ajuste"
      (close)="isIndexModalOpen = false"
    >
      <form class="space-y-4" (ngSubmit)="saveIndex()">
        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Tipo de Índice *</label>
          <select
            [(ngModel)]="indexFormData.indexType"
            name="indexType"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
          >
            <option value="ICL">ICL (Índice de Contratos de Locación - BCRA)</option>
            <option value="IPC">IPC (Índice de Precios al Consumidor - INDEC)</option>
            <option value="MANUAL">Otro / Manual</option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Período (YYYY-MM) *</label>
          <input
            type="text"
            [(ngModel)]="indexFormData.yearMonth"
            name="yearMonth"
            required
            placeholder="Ej: 2026-09"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono"
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Valor o Variación % *</label>
          <input
            type="number"
            step="0.01"
            [(ngModel)]="indexFormData.value"
            name="value"
            required
            placeholder="Ej: 15.4"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono"
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Observaciones / Fuente</label>
          <input
            type="text"
            [(ngModel)]="indexFormData.notes"
            name="notes"
            placeholder="Dato oficial INDEC/BCRA..."
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        <div class="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button type="button" (click)="isIndexModalOpen = false" class="px-4 py-2 text-sm text-slate-600">Cancelar</button>
          <button type="submit" class="px-5 py-2 bg-blue-600 text-white font-bold rounded-xl text-sm">Guardar Índice</button>
        </div>
      </form>
    </app-modal>
  `,
})
export class SettingsComponent implements OnInit {
  authService = inject(AuthService);
  private settingsService = inject(SettingsService);
  private indicesService = inject(IndicesService);
  private uploadsService = inject(UploadsService);
  private toastService = inject(ToastService);

  settings = signal<AgencySettings | null>(null);
  indices = signal<HistoricalIndex[]>([]);
  isSaving = signal(false);

  formData = {
    agencyName: 'Inmobiliaria Del Plata',
    cuit: '30-71234567-8',
    address: 'Av. Corrientes 1500, CABA',
    phone: '+54 11 4321-9876',
    email: 'contacto@inmobiliariadelplata.com',
    logoUrl: '',
    defaultDailyInterestRate: 0.02,
    alertExpiringDaysThreshold: 30,
  };

  dailyInterestRatePercent: number = 2;

  isIndexModalOpen = false;
  indexFormData = {
    indexType: 'ICL' as AdjustmentIndexType,
    yearMonth: '',
    value: 0,
    notes: '',
  };

  ngOnInit() {
    this.loadSettings();
    this.loadIndices();
  }

  loadSettings() {
    this.settingsService.getSettings().subscribe({
      next: (data) => {
        this.settings.set(data);
        this.dailyInterestRatePercent = Number(((data.defaultDailyInterestRate || 0.02) * 100).toFixed(2));
        this.formData = {
          agencyName: data.agencyName,
          cuit: data.cuit,
          address: data.address,
          phone: data.phone,
          email: data.email,
          logoUrl: data.logoUrl || '',
          defaultDailyInterestRate: data.defaultDailyInterestRate,
          alertExpiringDaysThreshold: data.alertExpiringDaysThreshold,
        };
      },
      error: () => this.toastService.error('Error al cargar configuración'),
    });
  }

  loadIndices() {
    this.indicesService.getAll().subscribe({
      next: (data) => this.indices.set(data),
      error: () => this.toastService.error('Error al cargar índices'),
    });
  }

  resolveUrl(url?: string | null): string {
    return resolveFileUrl(url);
  }

  onLogoSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      this.toastService.error('La imagen no debe superar los 5 MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e: any) => {
      const img = new Image();
      img.onload = () => {
        // Optimizar dimensiones del logo manteniendo relación de aspecto (max 400x200)
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const maxW = 400;
        const maxH = 200;

        if (width > maxW || height > maxH) {
          const ratio = Math.min(maxW / width, maxH / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);

        // Convertir a Data URL PNG (soporta transparencia perfecta)
        const base64Url = canvas.toDataURL('image/png', 0.95);
        this.formData.logoUrl = base64Url;
        this.toastService.success('Logo cargado y optimizado. Haz clic en "Guardar Cambios" para confirmar.');
      };
      img.onerror = () => {
        this.formData.logoUrl = e.target.result;
        this.toastService.success('Logo cargado. Haz clic en "Guardar Cambios" para confirmar.');
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  saveSettings() {
    this.isSaving.set(true);
    const payload = {
      ...this.formData,
      defaultDailyInterestRate: (this.dailyInterestRatePercent || 2) / 100,
    };

    this.settingsService.updateSettings(payload).subscribe({
      next: (data) => {
        this.isSaving.set(false);
        this.settings.set(data);
        this.dailyInterestRatePercent = Number(((data.defaultDailyInterestRate || 0.02) * 100).toFixed(2));
        this.toastService.success('Configuración guardada exitosamente');
      },
      error: () => {
        this.isSaving.set(false);
        this.toastService.error('Error al guardar configuración');
      },
    });
  }

  openAddIndexModal() {
    this.indexFormData = {
      indexType: 'ICL',
      yearMonth: '',
      value: 0,
      notes: '',
    };
    this.isIndexModalOpen = true;
  }

  saveIndex() {
    if (!this.indexFormData.yearMonth || !this.indexFormData.value) {
      this.toastService.error('Completa el mes y el valor del índice');
      return;
    }

    this.indicesService.create(this.indexFormData).subscribe({
      next: () => {
        this.isIndexModalOpen = false;
        this.toastService.success('Índice registrado');
        this.loadIndices();
      },
      error: (err) => this.toastService.error(err.error?.message || 'Error al guardar índice'),
    });
  }

  deleteIndex(idx: HistoricalIndex) {
    if (confirm(`¿Eliminar índice ${idx.indexType} ${idx.yearMonth}?`)) {
      this.indicesService.delete(idx.id).subscribe({
        next: () => {
          this.toastService.success('Índice eliminado');
          this.loadIndices();
        },
      });
    }
  }
}
