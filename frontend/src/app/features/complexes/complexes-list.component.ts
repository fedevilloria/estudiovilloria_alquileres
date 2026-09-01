import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ComplexesService } from '../../core/services/api.services';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { ModalComponent } from '../../shared/components/modal.component';
import { Complex } from '../../core/models/models';

@Component({
  selector: 'app-complexes-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, ModalComponent],
  template: `
    <div class="space-y-6">
      <!-- Top Title & Action Bar -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Complejos y Edificios</h1>
          <p class="text-sm text-slate-500 mt-1">Selecciona un complejo para administrar sus unidades alquilables y contratos</p>
        </div>

        @if (authService.canEdit()) {
          <button
            (click)="openCreateModal()"
            class="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow-md transition"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Nuevo Complejo
          </button>
        }
      </div>

      <!-- Search & Filters -->
      <div class="flex flex-col sm:flex-row gap-3">
        <div class="relative flex-1">
          <svg class="w-5 h-5 text-slate-400 absolute left-3.5 top-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            [(ngModel)]="searchQuery"
            placeholder="Buscar por alias, dirección o ciudad..."
            class="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm"
          />
        </div>
      </div>

      <!-- Loading State -->
      @if (isLoading()) {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (item of [1,2,3]; track item) {
            <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm animate-pulse space-y-4">
              <div class="h-6 bg-slate-200 rounded-md w-3/4"></div>
              <div class="h-4 bg-slate-100 rounded-md w-1/2"></div>
              <div class="h-16 bg-slate-50 rounded-xl"></div>
            </div>
          }
        </div>
      } @else if (filteredComplexes().length === 0) {
        <div class="text-center py-16 bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <div class="w-16 h-16 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h3 class="text-lg font-bold text-slate-800">No se encontraron complejos</h3>
          <p class="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            @if (searchQuery) {
              No hay complejos que coincidan con "{{ searchQuery }}".
            } @else {
              Aún no has registrado ningún complejo o edificio.
            }
          </p>
          @if (authService.canEdit() && !searchQuery) {
            <button
              (click)="openCreateModal()"
              class="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow transition"
            >
              Registrar Primer Complejo
            </button>
          }
        </div>
      } @else {
        <!-- Complexes Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          @for (complex of filteredComplexes(); track complex.id) {
            <div
              class="group relative bg-white rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-xl hover:shadow-blue-500/5 transition duration-200 overflow-hidden flex flex-col justify-between"
            >
              <div class="p-6">
                <!-- Header: Alias & Quick Badges -->
                <div class="flex items-start justify-between gap-3 mb-2">
                  <h3 class="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition">
                    {{ complex.alias }}
                  </h3>
                  <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                    {{ complex.metrics?.totalUnits || 0 }} {{ (complex.metrics?.totalUnits || 0) === 1 ? 'Unidad' : 'Unidades' }}
                  </span>
                </div>

                <!-- Address & City -->
                <p class="text-xs text-slate-500 font-medium flex items-center gap-1.5 mb-4">
                  <svg class="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>{{ complex.address }}</span>
                  @if (complex.city) {
                    <span class="text-slate-400">• {{ complex.city }}</span>
                  }
                </p>

                <!-- Units Occupancy Stats Box -->
                <div class="bg-slate-50 rounded-xl p-3.5 border border-slate-100 grid grid-cols-2 gap-2 text-center text-xs">
                  <div class="bg-white p-2 rounded-lg border border-slate-200/60 shadow-xs">
                    <p class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Alquiladas</p>
                    <p class="text-base font-extrabold text-emerald-600 mt-0.5">{{ complex.metrics?.rentedUnits || 0 }}</p>
                  </div>
                  <div class="bg-white p-2 rounded-lg border border-slate-200/60 shadow-xs">
                    <p class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Disponibles</p>
                    <p class="text-base font-extrabold text-slate-700 mt-0.5">{{ complex.metrics?.vacantUnits || 0 }}</p>
                  </div>
                </div>

                @if (complex.notes) {
                  <p class="text-xs text-slate-400 mt-3 line-clamp-2 italic">{{ complex.notes }}</p>
                }
              </div>

              <!-- Card Action Footer -->
              <div class="px-6 py-3.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
                <a
                  [routerLink]="['/complexes', complex.id]"
                  class="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 group-hover:gap-1.5 transition-all"
                >
                  Ver Unidades
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                  </svg>
                </a>

                @if (authService.isAdmin()) {
                  <div class="flex items-center gap-1">
                    <button
                      (click)="openEditModal(complex, $event)"
                      class="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-lg transition"
                      title="Editar Complejo"
                    >
                      <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    @if (authService.isAdminPrincipal()) {
                      <button
                        (click)="deleteComplex(complex, $event)"
                        class="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        title="Eliminar Complejo"
                      >
                        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    }
                  </div>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>

    <!-- Create / Edit Complex Modal -->
    <app-modal
      [isOpen]="isModalOpen"
      [title]="editingComplexId ? 'Editar Complejo' : 'Nuevo Complejo / Edificio'"
      (close)="isModalOpen = false"
    >
      <form class="space-y-4" (ngSubmit)="saveComplex()">
        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Alias del Edificio / Complejo *</label>
          <input
            type="text"
            [(ngModel)]="formData.alias"
            name="alias"
            required
            placeholder="Ej. Edificio Belgrano, Casa Los Álamos"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Dirección Física *</label>
          <input
            type="text"
            [(ngModel)]="formData.address"
            name="address"
            required
            placeholder="Ej. Av. Colón 1234"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Ciudad</label>
            <input
              type="text"
              [(ngModel)]="formData.city"
              name="city"
              placeholder="Ej. Mar del Plata"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Cant. Unidades Declaradas</label>
            <input
              type="number"
              [(ngModel)]="formData.totalUnitsDeclared"
              name="totalUnitsDeclared"
              min="1"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Observaciones (Opcional)</label>
          <textarea
            [(ngModel)]="formData.notes"
            name="notes"
            rows="2"
            placeholder="Detalles sobre el edificio o casa..."
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          ></textarea>
        </div>

        <div class="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            (click)="isModalOpen = false"
            class="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
          >
            Cancelar
          </button>
          <button
            type="submit"
            [disabled]="isSaving()"
            class="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow transition disabled:opacity-50"
          >
            {{ isSaving() ? 'Guardando...' : (editingComplexId ? 'Actualizar' : 'Crear Complejo') }}
          </button>
        </div>
      </form>
    </app-modal>
  `,
})
export class ComplexesListComponent implements OnInit {
  authService = inject(AuthService);
  private complexesService = inject(ComplexesService);
  private toastService = inject(ToastService);

  complexes = signal<Complex[]>([]);
  isLoading = signal(true);
  isSaving = signal(false);
  searchQuery = '';

  isModalOpen = false;
  editingComplexId: string | null = null;
  formData: { alias: string; address: string; city: string; totalUnitsDeclared: number; notes: string } = {
    alias: '',
    address: '',
    city: 'Buenos Aires',
    totalUnitsDeclared: 1,
    notes: '',
  };

  ngOnInit() {
    this.loadComplexes();
  }

  loadComplexes() {
    this.isLoading.set(true);
    this.complexesService.getAll().subscribe({
      next: (data) => {
        this.complexes.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
        this.toastService.error('Error al cargar la lista de complejos');
      },
    });
  }

  filteredComplexes() {
    if (!this.searchQuery) return this.complexes();
    const q = this.searchQuery.toLowerCase();
    return this.complexes().filter(
      (c) =>
        (c.alias || '').toLowerCase().includes(q) ||
        (c.address || '').toLowerCase().includes(q) ||
        ((c.city || '') && (c.city || '').toLowerCase().includes(q)),
    );
  }

  openCreateModal() {
    this.editingComplexId = null;
    this.formData = {
      alias: '',
      address: '',
      city: 'Buenos Aires',
      totalUnitsDeclared: 1,
      notes: '',
    };
    this.isModalOpen = true;
  }

  openEditModal(complex: Complex, event: Event) {
    event.stopPropagation();
    this.editingComplexId = complex.id;
    this.formData = {
      alias: complex.alias,
      address: complex.address,
      city: complex.city || 'Buenos Aires',
      totalUnitsDeclared: complex.totalUnitsDeclared || 1,
      notes: complex.notes || '',
    };
    this.isModalOpen = true;
  }

  saveComplex() {
    if (!this.formData.alias || !this.formData.address) {
      this.toastService.error('El alias y la dirección son obligatorios');
      return;
    }

    this.isSaving.set(true);

    if (this.editingComplexId) {
      this.complexesService.update(this.editingComplexId, this.formData).subscribe({
        next: () => {
          this.isSaving.set(false);
          this.isModalOpen = false;
          this.toastService.success('Complejo actualizado correctamente');
          this.loadComplexes();
        },
        error: (err) => {
          this.isSaving.set(false);
          this.toastService.error(err.error?.message || 'Error al actualizar complejo');
        },
      });
    } else {
      this.complexesService.create(this.formData).subscribe({
        next: () => {
          this.isSaving.set(false);
          this.isModalOpen = false;
          this.toastService.success('Complejo creado correctamente');
          this.loadComplexes();
        },
        error: (err) => {
          this.isSaving.set(false);
          this.toastService.error(err.error?.message || 'Error al crear complejo');
        },
      });
    }
  }

  deleteComplex(complex: Complex, event: Event) {
    event.stopPropagation();
    if (confirm(`¿Estás seguro de eliminar el complejo "${complex.alias}" y todas sus unidades asociadas?`)) {
      this.complexesService.delete(complex.id).subscribe({
        next: () => {
          this.toastService.success('Complejo eliminado');
          this.loadComplexes();
        },
        error: (err) => {
          this.toastService.error(err.error?.message || 'Error al eliminar');
        },
      });
    }
  }
}
