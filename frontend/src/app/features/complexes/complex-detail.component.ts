import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ComplexesService, UnitsService } from '../../core/services/api.services';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { ModalComponent } from '../../shared/components/modal.component';
import { BadgeComponent } from '../../shared/components/badge.component';
import { AppIconComponent } from '../../shared/components/icon.component';
import { Complex, Unit, UnitStatus } from '../../core/models/models';

@Component({
  selector: 'app-complex-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, ModalComponent, BadgeComponent, AppIconComponent],
  template: `
    <div class="space-y-6">
      <!-- Breadcrumb & Header -->
      <div>
        <nav class="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-2">
          <a routerLink="/complexes" class="hover:text-blue-600">Complejos</a>
          <span>/</span>
          <span class="text-slate-900">{{ complex()?.alias || 'Cargando...' }}</span>
        </nav>

        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div class="flex items-center gap-3">
              <!-- Back Arrow Button -->
              <a
                routerLink="/complexes"
                class="p-2 -ml-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition flex items-center justify-center shrink-0"
                title="Volver a Complejos"
              >
                <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </a>

              <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {{ complex()?.alias }}
              </h1>
            </div>
            <p class="text-sm text-slate-500 mt-1 sm:ml-10 flex items-center gap-1.5">
              <svg class="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {{ complex()?.address }}{{ complex()?.city ? ' • ' + complex()?.city : '' }}
            </p>
          </div>

          @if (authService.canEdit()) {
            <button
              (click)="openCreateUnitModal()"
              class="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow-md transition"
            >
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              Nueva Unidad
            </button>
          }
        </div>
      </div>

      <!-- Quick Metrics Ribbon -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p class="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Unidades</p>
          <p class="text-2xl font-black text-slate-900 mt-1">{{ complex()?.metrics?.totalUnits || 0 }}</p>
        </div>
        <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p class="text-xs font-bold text-emerald-600 uppercase tracking-wider">Alquiladas</p>
          <p class="text-2xl font-black text-emerald-600 mt-1">{{ complex()?.metrics?.rentedUnits || 0 }}</p>
        </div>
        <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p class="text-xs font-bold text-slate-400 uppercase tracking-wider">Disponibles</p>
          <p class="text-2xl font-black text-slate-700 mt-1">{{ complex()?.metrics?.vacantUnits || 0 }}</p>
        </div>
        <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p class="text-xs font-bold text-blue-600 uppercase tracking-wider">Ocupación</p>
          <p class="text-2xl font-black text-blue-600 mt-1">{{ complex()?.metrics?.occupancyRate || 0 }}%</p>
        </div>
      </div>

      <!-- Units Section -->
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-bold text-slate-900">Unidades de este Complejo</h2>
          <span class="text-xs text-slate-500 font-medium">Selecciona una unidad para ingresar a su detalle</span>
        </div>

        @if (isLoading()) {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            @for (item of [1,2,3]; track item) {
              <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm animate-pulse space-y-3">
                <div class="h-5 bg-slate-200 rounded w-1/2"></div>
                <div class="h-4 bg-slate-100 rounded w-3/4"></div>
              </div>
            }
          </div>
        } @else if (!complex()?.units || complex()?.units?.length === 0) {
          <div class="text-center py-12 bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
            <h3 class="text-base font-bold text-slate-800">No hay unidades dadas de alta</h3>
            <p class="text-xs text-slate-500 mt-1">Registra la primera unidad (depto, casa o local) en este complejo.</p>
            @if (authService.canEdit()) {
              <button
                (click)="openCreateUnitModal()"
                class="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow transition"
              >
                Agregar Unidad
              </button>
            }
          </div>
        } @else {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            @for (unit of complex()?.units; track unit.id) {
              <div
                class="group bg-white rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-xl hover:shadow-blue-500/5 transition duration-200 p-6 flex flex-col justify-between"
              >
                <div>
                  <!-- Unit Header: Identifier & Status Badge -->
                  <div class="flex items-center justify-between gap-3 mb-3">
                    <h3 class="text-lg font-black text-slate-900 group-hover:text-blue-600 transition">
                      {{ unit.identifier }}
                    </h3>
                    <app-badge
                      [type]="unit.status === 'RENTED' ? 'rented' : 'vacant'"
                      [label]="unit.status === 'RENTED' ? 'Alquilado' : 'Disponible'"
                      [dot]="true"
                    ></app-badge>
                  </div>

                  <!-- Features Specs -->
                  <div class="flex items-center gap-3 text-xs text-slate-600 mb-4 pb-3 border-b border-slate-100 font-medium">
                    @if (unit.bedrooms !== undefined) {
                      <span class="inline-flex items-center gap-1.5" title="Dormitorios">
                        <app-icon name="bed" class="w-3.5 h-3.5 text-slate-500"></app-icon>
                        <span class="leading-none">{{ unit.bedrooms }} {{ unit.bedrooms === 1 ? 'dorm' : 'dorms' }}</span>
                      </span>
                    }
                    @if (unit.bathrooms !== undefined) {
                      <span class="inline-flex items-center gap-1.5" title="Baños">
                        <app-icon name="bath" class="w-3.5 h-3.5 text-slate-500"></app-icon>
                        <span class="leading-none">{{ unit.bathrooms }} {{ unit.bathrooms === 1 ? 'baño' : 'baños' }}</span>
                      </span>
                    }
                    @if (unit.coveredAreaSqm) {
                      <span class="inline-flex items-center gap-1.5" title="Superficie cubierta">
                        <app-icon name="area" class="w-3.5 h-3.5 text-slate-500"></app-icon>
                        <span class="leading-none">{{ unit.coveredAreaSqm }} m²</span>
                      </span>
                    }
                  </div>

                  <!-- Tenant Info -->
                  @if (unit.status === 'RENTED' && unit.currentTenantName) {
                    <div class="bg-blue-50/50 p-3 rounded-xl border border-blue-100 text-xs mb-3 space-y-1">
                      <p class="text-slate-500 text-[10px] font-bold uppercase tracking-wider">Inquilino Actual</p>
                      <p class="font-bold text-slate-900">{{ unit.currentTenantName }}</p>
                      @if (unit.currentTenantPhone) {
                        <p class="text-slate-600 text-[11px]">{{ unit.currentTenantPhone }}</p>
                      }
                    </div>
                  } @else {
                    <div class="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs mb-3 text-slate-500 italic">
                      Unidad disponible para alquilar
                    </div>
                  }

                  @if (unit.features) {
                    <p class="text-xs text-slate-400 line-clamp-1 mb-2">{{ unit.features }}</p>
                  }
                </div>

                <!-- Footer: Action to Unit Detail -->
                <div class="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <a
                    [routerLink]="['/units', unit.id]"
                    class="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 group-hover:gap-1.5 transition-all"
                  >
                    Ver Detalle, Pagos y Recibos
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                    </svg>
                  </a>

                  @if (authService.isAdmin()) {
                    <button
                      (click)="deleteUnit(unit, $event)"
                      class="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                      title="Eliminar Unidad"
                    >
                      <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  }
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>

    <!-- Create Unit Modal -->
    <app-modal
      [isOpen]="isCreateModalOpen"
      title="Registrar Nueva Unidad"
      (close)="isCreateModalOpen = false"
    >
      <form class="space-y-4" (ngSubmit)="saveUnit()">
        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Identificador de Unidad *</label>
          <input
            type="text"
            [(ngModel)]="unitFormData.identifier"
            name="identifier"
            required
            placeholder="Ej. Depto 1A, PB, Casa Principal"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div class="grid grid-cols-3 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Habitaciones</label>
            <input
              type="number"
              [(ngModel)]="unitFormData.bedrooms"
              name="bedrooms"
              min="0"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Baños</label>
            <input
              type="number"
              [(ngModel)]="unitFormData.bathrooms"
              name="bathrooms"
              min="0"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Metros m²</label>
            <input
              type="number"
              [(ngModel)]="unitFormData.coveredAreaSqm"
              name="coveredAreaSqm"
              min="0"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Estado Inicial</label>
          <select
            [(ngModel)]="unitFormData.status"
            name="status"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="VACANT">Disponible</option>
            <option value="RENTED">Alquilado</option>
          </select>
        </div>

        @if (unitFormData.status === 'RENTED') {
          <div class="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <p class="text-xs font-bold text-slate-700">Datos del Inquilino Inicial</p>
            <div>
              <input
                type="text"
                [(ngModel)]="unitFormData.currentTenantName"
                name="tenantName"
                placeholder="Nombre y Apellido del inquilino"
                class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
              />
            </div>
            <div class="grid grid-cols-2 gap-2">
              <input
                type="text"
                [(ngModel)]="unitFormData.currentTenantPhone"
                name="tenantPhone"
                placeholder="Teléfono"
                class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
              />
              <input
                type="email"
                [(ngModel)]="unitFormData.currentTenantEmail"
                name="tenantEmail"
                placeholder="Email"
                class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
              />
            </div>
          </div>
        }

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Características / Comodidades</label>
          <textarea
            [(ngModel)]="unitFormData.features"
            name="features"
            rows="2"
            placeholder="Balcón, cochera, aire acondicionado..."
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500"
          ></textarea>
        </div>

        <div class="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            (click)="isCreateModalOpen = false"
            class="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
          >
            Cancelar
          </button>
          <button
            type="submit"
            [disabled]="isSaving()"
            class="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow transition disabled:opacity-50"
          >
            {{ isSaving() ? 'Guardando...' : 'Crear Unidad' }}
          </button>
        </div>
      </form>
    </app-modal>
  `,
})
export class ComplexDetailComponent implements OnInit {
  authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private complexesService = inject(ComplexesService);
  private unitsService = inject(UnitsService);
  private toastService = inject(ToastService);

  complexId = '';
  complex = signal<Complex | null>(null);
  isLoading = signal(true);
  isSaving = signal(false);

  isCreateModalOpen = false;
  unitFormData: {
    identifier: string;
    bedrooms: number;
    bathrooms: number;
    coveredAreaSqm?: number;
    status: UnitStatus;
    currentTenantName: string;
    currentTenantPhone: string;
    currentTenantEmail: string;
    features: string;
  } = {
    identifier: '',
    bedrooms: 1,
    bathrooms: 1,
    status: 'VACANT',
    currentTenantName: '',
    currentTenantPhone: '',
    currentTenantEmail: '',
    features: '',
  };

  ngOnInit() {
    this.complexId = this.route.snapshot.paramMap.get('id') || '';
    if (this.complexId) {
      this.loadComplex();
    }
  }

  loadComplex() {
    this.isLoading.set(true);
    this.complexesService.getById(this.complexId).subscribe({
      next: (data) => {
        this.complex.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
        this.toastService.error('Error al cargar complejo');
      },
    });
  }

  openCreateUnitModal() {
    this.unitFormData = {
      identifier: '',
      bedrooms: 1,
      bathrooms: 1,
      status: 'VACANT',
      currentTenantName: '',
      currentTenantPhone: '',
      currentTenantEmail: '',
      features: '',
    };
    this.isCreateModalOpen = true;
  }

  saveUnit() {
    if (!this.unitFormData.identifier) {
      this.toastService.error('El identificador de la unidad es obligatorio');
      return;
    }

    this.isSaving.set(true);
    this.unitsService
      .create({
        ...this.unitFormData,
        complexId: this.complexId,
      })
      .subscribe({
        next: () => {
          this.isSaving.set(false);
          this.isCreateModalOpen = false;
          this.toastService.success('Unidad creada exitosamente');
          this.loadComplex();
        },
        error: (err) => {
          this.isSaving.set(false);
          this.toastService.error(err.error?.message || 'Error al crear unidad');
        },
      });
  }

  deleteUnit(unit: Unit, event: Event) {
    event.stopPropagation();
    if (confirm(`¿Estás seguro de eliminar la unidad "${unit.identifier}"?`)) {
      this.unitsService.delete(unit.id).subscribe({
        next: () => {
          this.toastService.success('Unidad eliminada');
          this.loadComplex();
        },
        error: (err) => {
          this.toastService.error(err.error?.message || 'Error al eliminar unidad');
        },
      });
    }
  }
}
