import { Component, computed, signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AppIconComponent } from '../../shared/components/icon.component';

export interface TutorialStep {
  title: string;
  description: string;
  highlight?: string;
  badgeText?: string;
  visualType?: 'complex_create' | 'unit_create' | 'attribute_edit' | 'receipt_voucher' | 'contract_create' | 'receipt_print' | 'alerts_panel' | 'settings_config';
}

export interface Tutorial {
  id: string;
  title: string;
  category: 'complexes' | 'units' | 'contracts' | 'payments' | 'alerts' | 'settings';
  categoryLabel: string;
  icon: string;
  estimatedMinutes: number;
  difficulty: 'Básico' | 'Intermedio' | 'Avanzado';
  summary: string;
  tags: string[];
  actionLink?: string;
  actionText?: string;
  proTip?: string;
  steps: TutorialStep[];
}

export interface FaqItem {
  question: string;
  answer: string;
  category: string;
  isOpen?: boolean;
}

@Component({
  selector: 'app-help',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, AppIconComponent],
  template: `
    <div class="space-y-8 max-w-7xl mx-auto pb-12">
      <!-- 1. Header & Hero Banner -->
      <div class="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 rounded-3xl p-6 sm:p-10 text-white shadow-xl border border-slate-800">
        <!-- Decorative subtle background elements -->
        <div class="absolute -right-12 -bottom-12 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div class="absolute -left-12 -top-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none"></div>

        <div class="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div class="space-y-3 max-w-2xl">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold border border-blue-400/30 backdrop-blur-md">
              <app-icon name="lightbulb" class="w-3.5 h-3.5 text-blue-300"></app-icon>
              <span>Centro de Ayuda & Guías Paso a Paso</span>
            </div>
            <h1 class="text-3xl sm:text-4xl font-black tracking-tight text-white leading-tight">
              ¿Cómo podemos ayudarte hoy?
            </h1>
            <p class="text-sm sm:text-base text-slate-300 leading-relaxed">
              Aprende a dominar cada funcionalidad del sistema de gestión de alquileres del
              <strong class="text-blue-300 font-semibold">Estudio Villoria</strong> con tutoriales interactivos, explicaciones detalladas y capturas visuales.
            </p>
          </div>

          <!-- Quick Stats Pills -->
          <div class="grid grid-cols-3 gap-3 w-full lg:w-auto shrink-0">
            <div class="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-3 sm:p-4 text-center">
              <p class="text-2xl sm:text-3xl font-black text-blue-400">{{ tutorials.length }}</p>
              <p class="text-[11px] font-bold text-slate-300 uppercase tracking-wider mt-0.5">Tutoriales</p>
            </div>
            <div class="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-3 sm:p-4 text-center">
              <p class="text-2xl sm:text-3xl font-black text-emerald-400">100%</p>
              <p class="text-[11px] font-bold text-slate-300 uppercase tracking-wider mt-0.5">Interactivos</p>
            </div>
            <div class="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-3 sm:p-4 text-center">
              <p class="text-2xl sm:text-3xl font-black text-amber-400">v1.0</p>
              <p class="text-[11px] font-bold text-slate-300 uppercase tracking-wider mt-0.5">Actualizado</p>
            </div>
          </div>
        </div>

        <!-- Real-Time Search Bar -->
        <div class="mt-8 relative z-10">
          <div class="relative max-w-3xl">
            <svg class="w-5 h-5 text-slate-400 absolute left-4 top-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              [(ngModel)]="searchQuery"
              placeholder="Buscar tutorial (ej: 'cargar complejo', 'subir comprobante', 'ajuste ipc', 'modificar departamento', 'emitir recibo')..."
              class="w-full pl-12 pr-10 py-3.5 bg-white/95 text-slate-900 placeholder-slate-400 rounded-2xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-blue-500/40 shadow-xl border border-white/20"
            />
            @if (searchQuery) {
              <button
                (click)="searchQuery = ''"
                class="absolute right-3.5 top-3 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition"
                title="Borrar búsqueda"
              >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            }
          </div>
        </div>
      </div>

      <!-- 2. Category Filter Chips -->
      <div class="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
        @for (cat of categories; track cat.id) {
          <button
            (click)="selectedCategory.set(cat.id)"
            class="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition inline-flex items-center gap-2 shrink-0 cursor-pointer shadow-xs"
            [ngClass]="selectedCategory() === cat.id
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
              : 'bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200'"
          >
            <app-icon [name]="cat.icon" class="w-4 h-4"></app-icon>
            <span class="leading-none">{{ cat.label }}</span>
            <span
              class="px-1.5 py-0.5 rounded-md text-[10px] font-black leading-none"
              [ngClass]="selectedCategory() === cat.id ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-500'"
            >
              {{ getCategoryCount(cat.id) }}
            </span>
          </button>
        }
      </div>

      <!-- 3. Tutorials Section Header -->
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-xl font-extrabold text-slate-900">Guías y Tutoriales Disponibles</h2>
          <p class="text-xs sm:text-sm text-slate-500 mt-0.5">
            Selecciona un tema para ver el paso a paso detallado o iniciar el recorrido interactivo.
          </p>
        </div>
        <span class="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
          {{ filteredTutorials().length }} de {{ tutorials.length }} guías
        </span>
      </div>

      <!-- 4. Tutorial Cards Grid -->
      @if (filteredTutorials().length === 0) {
        <div class="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
          <div class="w-16 h-16 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <app-icon name="search" class="w-8 h-8 text-slate-400"></app-icon>
          </div>
          <h3 class="text-lg font-bold text-slate-800">No encontramos resultados para "{{ searchQuery }}"</h3>
          <p class="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            Prueba buscando con palabras clave como <span class="font-semibold text-blue-600">"complejo"</span>,
            <span class="font-semibold text-blue-600">"unidad"</span>, <span class="font-semibold text-blue-600">"comprobante"</span>,
            o haz clic en "Ver Todos".
          </p>
          <button
            (click)="searchQuery = ''; selectedCategory.set('all')"
            class="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow transition cursor-pointer"
          >
            Restablecer Filtros
          </button>
        </div>
      } @else {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          @for (tut of filteredTutorials(); track tut.id) {
            <div
              class="group bg-white rounded-3xl border border-slate-200 hover:border-blue-400 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-200 flex flex-col justify-between overflow-hidden"
            >
              <!-- Card Top -->
              <div class="p-6 sm:p-7 space-y-4">
                <!-- Meta Header -->
                <div class="flex items-center justify-between gap-3">
                  <div class="flex items-center gap-3">
                    <div class="w-11 h-11 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0 shadow-xs border border-blue-100">
                      <app-icon [name]="tut.icon" class="w-5 h-5 text-blue-600"></app-icon>
                    </div>
                    <div>
                      <span class="text-[11px] font-bold text-blue-600 uppercase tracking-wider block">
                        {{ tut.categoryLabel }}
                      </span>
                      <span class="text-xs text-slate-400 inline-flex items-center gap-1.5 font-medium mt-0.5">
                        <app-icon name="timer" class="w-3.5 h-3.5 text-slate-400"></app-icon>
                        <span class="leading-none">{{ tut.estimatedMinutes }} min de lectura • {{ tut.steps.length }} pasos</span>
                      </span>
                    </div>
                  </div>

                  <span
                    class="px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider"
                    [ngClass]="{
                      'bg-emerald-50 text-emerald-700 border border-emerald-200': tut.difficulty === 'Básico',
                      'bg-amber-50 text-amber-700 border border-amber-200': tut.difficulty === 'Intermedio',
                      'bg-purple-50 text-purple-700 border border-purple-200': tut.difficulty === 'Avanzado'
                    }"
                  >
                    {{ tut.difficulty }}
                  </span>
                </div>

                <!-- Title & Summary -->
                <div>
                  <h3 class="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition">
                    {{ tut.title }}
                  </h3>
                  <p class="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
                    {{ tut.summary }}
                  </p>
                </div>

                <!-- Step Highlights preview -->
                <div class="bg-slate-50 rounded-2xl p-3.5 border border-slate-100 space-y-2">
                  <p class="text-[11px] font-extrabold text-slate-600 uppercase tracking-wider inline-flex items-center gap-1.5">
                    <app-icon name="clipboard" class="w-3.5 h-3.5 text-slate-500"></app-icon>
                    <span class="leading-none">Resumen de pasos:</span>
                  </p>
                  <div class="space-y-1.5">
                    @for (step of tut.steps; track step.title; let i = $index) {
                      <div class="flex items-start gap-2 text-xs text-slate-600">
                        <span class="w-4 h-4 rounded-full bg-blue-100 text-blue-700 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                          {{ i + 1 }}
                        </span>
                        <span class="font-medium truncate">{{ step.title }}</span>
                      </div>
                    }
                  </div>
                </div>

                <!-- Tags -->
                <div class="flex flex-wrap gap-1.5 pt-1">
                  @for (tag of tut.tags; track tag) {
                    <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-medium">
                      #{{ tag }}
                    </span>
                  }
                </div>
              </div>

              <!-- Card Bottom Actions -->
              <div class="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                  (click)="openInteractiveModal(tut)"
                  class="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Ver Paso a Paso</span>
                </button>

                @if (tut.actionLink) {
                  <a
                    [routerLink]="tut.actionLink"
                    class="px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-700 hover:text-blue-600 text-xs font-bold rounded-xl border border-slate-200 transition flex items-center gap-1 shadow-2xs"
                  >
                    <span>{{ tut.actionText || 'Ir a la Sección' }}</span>
                    <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                    </svg>
                  </a>
                }
              </div>
            </div>
          }
        </div>
      }

      <!-- 5. Interactive Walkthrough Modal / Step Viewer -->
      @if (activeModalTutorial(); as tut) {
        <div
          class="fixed inset-0 z-[9999] bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-hidden animate-in fade-in duration-200"
          (click)="closeInteractiveModal()"
        >
          <div
            class="relative bg-white rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-3xl lg:max-w-4xl h-[90vh] sm:h-[85vh] max-h-[820px] flex flex-col overflow-hidden border border-slate-200/80 animate-in fade-in zoom-in-95 duration-200"
            (click)="$event.stopPropagation()"
          >
            
            <!-- Modal Header (Generous padding & breathing room) -->
            <div class="bg-slate-900 text-white px-6 sm:px-8 py-6 sm:py-7 flex items-start justify-between gap-4 sm:gap-6 shrink-0 border-b border-slate-800">
              <div class="flex items-start sm:items-center gap-4 sm:gap-5 min-w-0">
                <div class="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-lg shadow-blue-600/30">
                  <app-icon [name]="tut.icon" class="w-6 h-6 sm:w-7 sm:h-7 text-white"></app-icon>
                </div>
                <div class="min-w-0 space-y-1.5">
                  <div class="flex items-center gap-2.5">
                    <span class="text-xs font-black uppercase tracking-wider text-blue-400 leading-none">{{ tut.categoryLabel }}</span>
                    <span class="text-slate-600 text-xs leading-none">•</span>
                    <span class="text-xs text-slate-300 font-semibold leading-none">{{ tut.estimatedMinutes }} min de lectura</span>
                  </div>
                  <h3 class="font-black text-lg sm:text-xl lg:text-2xl text-white leading-snug tracking-tight">
                    {{ tut.title }}
                  </h3>
                </div>
              </div>

              <button
                (click)="closeInteractiveModal()"
                class="p-2 sm:p-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer shrink-0 -mr-2 -mt-1"
                title="Cerrar tutorial"
              >
                <app-icon name="close" class="w-5 h-5"></app-icon>
              </button>
            </div>

            <!-- Step Progress Indicator -->
            <div class="bg-slate-50 px-5 sm:px-7 py-2.5 sm:py-3 border-b border-slate-200/80 shrink-0">
              <div class="flex items-center justify-between gap-2 sm:gap-3">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="px-2 sm:px-2.5 py-0.5 rounded-md bg-blue-100 text-blue-800 text-[11px] sm:text-xs font-black shrink-0 leading-normal">
                    Paso {{ currentStepIndex() + 1 }} de {{ tut.steps.length }}
                  </span>
                  <span class="text-xs sm:text-sm font-extrabold text-slate-800 truncate">
                    {{ tut.steps[currentStepIndex()].title }}
                  </span>
                </div>
                <div class="flex items-center gap-1 sm:gap-1.5 shrink-0">
                  @for (step of tut.steps; track step.title; let i = $index) {
                    <button
                      (click)="currentStepIndex.set(i)"
                      class="h-2 rounded-full transition-all cursor-pointer"
                      [ngClass]="currentStepIndex() === i ? 'bg-blue-600 w-6 sm:w-7' : i < currentStepIndex() ? 'bg-blue-300 w-2.5 sm:w-3' : 'bg-slate-300 w-2.5 sm:w-3'"
                      [title]="'Ir al paso ' + (i + 1)"
                    ></button>
                  }
                </div>
              </div>
            </div>

            <!-- Modal Body (Independent Scrollable Container) -->
            <div class="p-5 sm:p-7 overflow-y-auto flex-1 min-h-0 space-y-5 sm:space-y-6 overscroll-contain">
              
              <!-- Step Content Box -->
              <div class="space-y-3 sm:space-y-4">
                <div class="flex items-start gap-3">
                  <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-blue-600 text-white font-black text-xs sm:text-sm flex items-center justify-center shrink-0 shadow-md">
                    {{ currentStepIndex() + 1 }}
                  </div>
                  <div class="min-w-0 flex-1">
                    <h4 class="text-base sm:text-lg font-black text-slate-900 leading-tight">
                      {{ tut.steps[currentStepIndex()].title }}
                    </h4>
                    <p class="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed whitespace-pre-line">
                      {{ tut.steps[currentStepIndex()].description }}
                    </p>
                  </div>
                </div>

                <!-- Highlight Box if present -->
                @if (tut.steps[currentStepIndex()].highlight) {
                  <div class="p-3.5 sm:p-4 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-start gap-3">
                    <app-icon name="lightbulb" class="w-5 h-5 text-amber-500 shrink-0 mt-0.5"></app-icon>
                    <div class="text-xs text-amber-900 leading-relaxed font-medium">
                      <strong class="font-bold block mb-0.5">Nota importante:</strong>
                      {{ tut.steps[currentStepIndex()].highlight }}
                    </div>
                  </div>
                }
              </div>

              <!-- Visual Realistic Mockup Illustration of the Step -->
              <div class="border border-slate-200 rounded-2xl overflow-hidden bg-slate-950 p-3 sm:p-5 text-white shadow-inner">
                <div class="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800 text-xs text-slate-400">
                  <div class="flex items-center gap-2">
                    <span class="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                    <span class="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                    <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                    <span class="font-mono text-[11px] text-slate-300 ml-1 sm:ml-2">Estudio Villoria • Alquileres</span>
                  </div>
                  <span class="text-[10px] sm:text-[11px] bg-blue-900/60 text-blue-300 px-2 py-0.5 rounded-full font-bold border border-blue-700/50">
                    Captura Interactiva
                  </span>
                </div>

                <!-- Step-specific Realistic UI Mockups -->
                <div class="pt-4">
                  @switch (tut.steps[currentStepIndex()].visualType) {
                    
                    <!-- 1. COMPLEX CREATE MOCKUP -->
                    @case ('complex_create') {
                      <div class="bg-white text-slate-900 rounded-xl p-5 shadow-lg border border-slate-200 max-w-lg mx-auto space-y-4">
                        <div class="flex items-center justify-between border-b pb-2">
                          <h5 class="font-bold text-sm text-slate-900">Registrar Nuevo Complejo</h5>
                          <app-icon name="close" class="w-3.5 h-3.5 text-slate-400"></app-icon>
                        </div>
                        <div class="space-y-3 text-xs">
                          <div>
                            <label class="font-bold text-slate-700 block mb-1">Alias / Nombre del Complejo *</label>
                            <div class="p-2 border-2 border-blue-500 bg-blue-50/30 rounded-lg font-medium text-slate-800 flex items-center justify-between">
                              <span>Edificio Los Paraísos</span>
                              <span class="text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded font-bold">Campo Clave</span>
                            </div>
                          </div>
                          <div class="grid grid-cols-2 gap-2">
                            <div>
                              <label class="font-semibold text-slate-600 block mb-1">Dirección *</label>
                              <div class="p-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-700">
                                Piedras 2154
                              </div>
                            </div>
                            <div>
                              <label class="font-semibold text-slate-600 block mb-1">Ciudad *</label>
                              <div class="p-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-700">
                                Villa María
                              </div>
                            </div>
                          </div>
                          <div>
                            <label class="font-semibold text-slate-600 block mb-1">Barrio</label>
                            <div class="p-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-700">
                              Centro
                            </div>
                          </div>
                        </div>
                        <div class="pt-2 flex justify-end gap-2 border-t">
                          <span class="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-600 text-xs font-semibold">Cancelar</span>
                          <span class="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold flex items-center gap-1.5 shadow animate-pulse">
                            <app-icon name="check" class="w-3.5 h-3.5"></app-icon>
                            <span>Guardar Complejo</span>
                          </span>
                        </div>
                      </div>
                    }

                    <!-- 2. UNIT CREATE MOCKUP -->
                    @case ('unit_create') {
                      <div class="bg-white text-slate-900 rounded-xl p-5 shadow-lg border border-slate-200 max-w-lg mx-auto space-y-4">
                        <div class="flex items-center justify-between border-b pb-2">
                          <h5 class="font-bold text-sm text-slate-900">Agregar Unidad al Complejo</h5>
                          <app-icon name="close" class="w-3.5 h-3.5 text-slate-400"></app-icon>
                        </div>
                        <div class="space-y-3 text-xs">
                          <div class="grid grid-cols-2 gap-2">
                            <div>
                              <label class="font-bold text-slate-700 block mb-1">Identificador *</label>
                              <div class="p-2 border-2 border-blue-500 bg-blue-50/40 rounded-lg font-bold text-blue-900">
                                Dpto 2B
                              </div>
                            </div>
                            <div>
                              <label class="font-bold text-slate-700 block mb-1">Tipo de Inmueble</label>
                              <div class="p-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-700 flex items-center justify-between">
                                <span>Departamento</span>
                                <app-icon name="building" class="w-3.5 h-3.5 text-blue-600"></app-icon>
                              </div>
                            </div>
                          </div>
                          <div class="grid grid-cols-3 gap-2">
                            <div>
                              <label class="font-semibold text-slate-600 block mb-1">Ambientes</label>
                              <div class="p-2 border border-slate-300 rounded-lg bg-slate-50 text-center font-bold">2</div>
                            </div>
                            <div>
                              <label class="font-semibold text-slate-600 block mb-1">Baños</label>
                              <div class="p-2 border border-slate-300 rounded-lg bg-slate-50 text-center font-bold">1</div>
                            </div>
                            <div>
                              <label class="font-semibold text-slate-600 block mb-1">Superficie</label>
                              <div class="p-2 border border-slate-300 rounded-lg bg-slate-50 text-center font-bold">48 m²</div>
                            </div>
                          </div>
                        </div>
                        <div class="pt-2 flex justify-end gap-2 border-t">
                          <span class="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold flex items-center gap-1.5 shadow">
                            <app-icon name="check" class="w-3.5 h-3.5"></app-icon>
                            <span>Guardar Unidad</span>
                          </span>
                        </div>
                      </div>
                    }

                    <!-- 3. ATTRIBUTE EDIT MOCKUP -->
                    @case ('attribute_edit') {
                      <div class="bg-white text-slate-900 rounded-xl p-5 shadow-lg border border-slate-200 max-w-lg mx-auto space-y-3">
                        <div class="flex items-center justify-between border-b pb-2">
                          <div class="flex items-center gap-2">
                            <span class="p-1.5 bg-blue-100 text-blue-700 rounded-lg font-bold text-xs flex items-center justify-center">
                              <app-icon name="pencil" class="w-3.5 h-3.5"></app-icon>
                            </span>
                            <h5 class="font-bold text-sm text-slate-900">Modificar Atributos de Unidad</h5>
                          </div>
                          <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">Edición en tiempo real</span>
                        </div>
                        <div class="space-y-2 text-xs">
                          <div class="p-3 bg-blue-50/60 rounded-xl border border-blue-200">
                            <p class="font-bold text-blue-900">Dpto 1A — Edificio Central</p>
                            <p class="text-[11px] text-slate-600">Puedes modificar número de ambientes, metros cuadrados, servicios y notas internas.</p>
                          </div>
                          <div class="grid grid-cols-2 gap-2">
                            <div class="p-2 bg-slate-50 rounded-lg border">
                              <span class="text-[10px] text-slate-400 block uppercase font-bold">Cochera</span>
                              <span class="font-bold text-slate-800">Sí (N° 4)</span>
                            </div>
                            <div class="p-2 bg-slate-50 rounded-lg border">
                              <span class="text-[10px] text-slate-400 block uppercase font-bold">Mascotas</span>
                              <span class="font-bold text-slate-800 flex items-center gap-1.5">
                                <app-icon name="paw" class="w-3.5 h-3.5 text-emerald-600"></app-icon>
                                <span>Permitidas</span>
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    }

                    <!-- 4. RECEIPT VOUCHER MOCKUP -->
                    @case ('receipt_voucher') {
                      <div class="bg-white text-slate-900 rounded-xl p-5 shadow-lg border border-slate-200 max-w-lg mx-auto space-y-3">
                        <div class="flex items-center justify-between border-b pb-2">
                          <h5 class="font-bold text-sm text-slate-900">Cargar Comprobante de Transferencia</h5>
                          <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">Pendiente de Aprobación</span>
                        </div>
                        <div class="p-4 border-2 border-dashed border-blue-400 bg-blue-50/40 rounded-xl text-center space-y-1">
                          <div class="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mx-auto mb-1">
                            <app-icon name="contract" class="w-5 h-5"></app-icon>
                          </div>
                          <p class="text-xs font-bold text-blue-900">comprobante_agosto_inquilino.pdf</p>
                          <p class="text-[11px] text-slate-500">Monto: $280.000 • Transferencia Bancaria</p>
                        </div>
                        <div class="flex justify-between items-center pt-2">
                          <span class="text-xs text-slate-500">Registrado por: Operador</span>
                          <span class="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow">
                            <app-icon name="check" class="w-3.5 h-3.5"></app-icon>
                            <span>Aprobar y Marcar Pagado</span>
                          </span>
                        </div>
                      </div>
                    }

                    <!-- 5. CONTRACT CREATE MOCKUP -->
                    @case ('contract_create') {
                      <div class="bg-white text-slate-900 rounded-xl p-5 shadow-lg border border-slate-200 max-w-lg mx-auto space-y-3">
                        <div class="flex items-center justify-between border-b pb-2">
                          <h5 class="font-bold text-sm text-slate-900">Alta de Contrato de Locación</h5>
                          <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">Ajuste Automático</span>
                        </div>
                        <div class="grid grid-cols-2 gap-2 text-xs">
                          <div class="p-2.5 bg-slate-50 rounded-xl border">
                            <span class="text-[10px] text-slate-400 uppercase font-bold block">Inquilino</span>
                            <span class="font-bold text-slate-900">Juan Carlos Pérez</span>
                            <span class="text-[10px] text-slate-500 block">DNI: 35.123.456</span>
                          </div>
                          <div class="p-2.5 bg-slate-50 rounded-xl border">
                            <span class="text-[10px] text-slate-400 uppercase font-bold block">Alquiler Inicial</span>
                            <span class="font-bold text-blue-700 text-sm">$ 250.000 / mes</span>
                            <span class="text-[10px] text-slate-500 block">Vencimiento: Día 10</span>
                          </div>
                        </div>
                        <div class="p-2.5 bg-indigo-50 border border-indigo-200 rounded-xl text-xs space-y-1">
                          <p class="font-bold text-indigo-900">Regla de Ajuste: Cuatrimestral por IPC (INDEC)</p>
                          <p class="text-[11px] text-indigo-700">El sistema calculará automáticamente el porcentaje de incremento en cada fecha fijada.</p>
                        </div>
                      </div>
                    }

                    <!-- 6. RECEIPT PRINT MOCKUP -->
                    @case ('receipt_print') {
                      <div class="bg-white text-slate-900 rounded-xl p-5 shadow-lg border border-slate-200 max-w-lg mx-auto space-y-3">
                        <div class="border-b pb-2 flex justify-between items-center">
                          <div>
                            <span class="text-xs font-black text-slate-900 uppercase">ESTUDIO VILLORIA</span>
                            <p class="text-[10px] text-slate-500">Recibo Oficial N° 0001-000042</p>
                          </div>
                          <span class="px-2.5 py-1 bg-emerald-600 text-white rounded-lg text-xs font-black shadow-xs flex items-center gap-1.5">
                            <app-icon name="printer" class="w-3.5 h-3.5"></app-icon>
                            <span>Imprimir Recibo</span>
                          </span>
                        </div>
                        <div class="text-xs space-y-1.5 py-1">
                          <div class="flex justify-between font-medium text-slate-700">
                            <span>Locación Inmueble (Período Agosto 2026):</span>
                            <span class="font-bold text-slate-900">$ 250.000,00</span>
                          </div>
                          <div class="flex justify-between font-medium text-slate-700">
                            <span>Agua / Cloacas / Desagües:</span>
                            <span class="font-bold text-slate-900">$ 12.400,00</span>
                          </div>
                          <div class="flex justify-between font-medium text-slate-700">
                            <span>Expensas Comunes Ordinarias:</span>
                            <span class="font-bold text-slate-900">$ 18.000,00</span>
                          </div>
                          <div class="border-t pt-1.5 flex justify-between font-bold text-sm text-blue-700">
                            <span>TOTAL RECIBIDO:</span>
                            <span>$ 280.400,00</span>
                          </div>
                        </div>
                      </div>
                    }

                    <!-- 7. ALERTS PANEL MOCKUP -->
                    @case ('alerts_panel') {
                      <div class="bg-white text-slate-900 rounded-xl p-5 shadow-lg border border-slate-200 max-w-lg mx-auto space-y-3">
                        <div class="flex items-center justify-between border-b pb-2">
                          <h5 class="font-bold text-sm text-slate-900">Panel de Alertas y Semáforo</h5>
                          <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">3 Alertas Activas</span>
                        </div>
                        <div class="grid grid-cols-3 gap-2 text-xs text-center">
                          <div class="p-2 bg-amber-50 rounded-xl border border-amber-200">
                            <span class="text-xs font-bold text-amber-800">Contratos</span>
                            <p class="text-lg font-black text-amber-700">2</p>
                            <span class="text-[9px] text-amber-600">&lt; 30 días</span>
                          </div>
                          <div class="p-2 bg-blue-50 rounded-xl border border-blue-200">
                            <span class="text-xs font-bold text-blue-800">Ajustes IPC</span>
                            <p class="text-lg font-black text-blue-700">1</p>
                            <span class="text-[9px] text-blue-600">Pendiente</span>
                          </div>
                          <div class="p-2 bg-rose-50 rounded-xl border border-rose-200">
                            <span class="text-xs font-bold text-rose-800">Morosidad</span>
                            <p class="text-lg font-black text-rose-700">0</p>
                            <span class="text-[9px] text-emerald-600">Al día</span>
                          </div>
                        </div>
                      </div>
                    }

                    <!-- 8. SETTINGS MOCKUP -->
                    @case ('settings_config') {
                      <div class="bg-white text-slate-900 rounded-xl p-5 shadow-lg border border-slate-200 max-w-lg mx-auto space-y-3">
                        <div class="flex items-center justify-between border-b pb-2">
                          <h5 class="font-bold text-sm text-slate-900">Configuración e Índices</h5>
                          <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800">Estudio Villoria</span>
                        </div>
                        <div class="flex items-center gap-3 p-2 bg-slate-50 rounded-xl border">
                          <div class="w-12 h-12 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-lg">⚖️</div>
                          <div>
                            <p class="font-bold text-xs text-slate-800">Logo de Inmobiliaria y Membrete</p>
                            <p class="text-[11px] text-slate-500">Aparece automáticamente en el encabezado de los recibos</p>
                          </div>
                        </div>
                        <div class="p-2.5 bg-blue-50 rounded-xl border border-blue-200 text-xs">
                          <p class="font-bold text-blue-900">Tabla de Índices IPC / ICL</p>
                          <p class="text-[11px] text-blue-700">Mantiene el histórico mensual para el cálculo exacto de aumentos.</p>
                        </div>
                      </div>
                    }

                    <!-- DEFAULT FALLBACK MOCKUP -->
                    @default {
                      <div class="bg-white text-slate-900 rounded-xl p-6 shadow text-center text-xs text-slate-500">
                        Visual interactivo del paso del sistema
                      </div>
                    }
                  }
                </div>
              </div>

              <!-- Pro-tip footer if available in tutorial -->
              @if (tut.proTip) {
                <div class="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-start gap-3">
                  <app-icon name="sparkles" class="w-5 h-5 text-amber-500 shrink-0 mt-0.5"></app-icon>
                  <div>
                    <strong class="text-xs font-bold text-indigo-900 block">Consejo Pro:</strong>
                    <p class="text-xs text-indigo-800 mt-0.5">{{ tut.proTip }}</p>
                  </div>
                </div>
              }
            </div>

            <!-- Modal Bottom Navigation Controls (Fixed at bottom) -->
            <div class="bg-slate-50 px-5 sm:px-7 py-3 sm:py-3.5 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
              <button
                (click)="prevStep()"
                [disabled]="currentStepIndex() === 0"
                class="px-3.5 sm:px-4 py-2 sm:py-2.5 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5 cursor-pointer shadow-2xs active:scale-95"
              >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
                </svg>
                <span>Paso Anterior</span>
              </button>

              <div class="flex items-center gap-2">
                @if (currentStepIndex() < tut.steps.length - 1) {
                  <button
                    (click)="nextStep()"
                    class="px-4 sm:px-5 py-2 sm:py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition inline-flex items-center gap-1.5 cursor-pointer active:scale-95"
                  >
                    <span>Siguiente Paso</span>
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                } @else {
                  <button
                    (click)="closeInteractiveModal()"
                    class="px-4 sm:px-5 py-2 sm:py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition inline-flex items-center gap-1.5 cursor-pointer active:scale-95"
                  >
                    <app-icon name="check" class="w-4 h-4"></app-icon>
                    <span>¡Entendido, Finalizar!</span>
                  </button>
                }
              </div>
            </div>

          </div>
        </div>
      }

      <!-- 6. Preguntas Frecuentes (FAQ) Accordion -->
      <div class="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 border border-indigo-100 shadow-xs">
            <app-icon name="help-circle" class="w-6 h-6 text-indigo-600"></app-icon>
          </div>
          <div>
            <h2 class="text-xl font-extrabold text-slate-900 leading-tight">Preguntas Frecuentes (FAQ)</h2>
            <p class="text-xs sm:text-sm text-slate-500 mt-0.5">Respuestas rápidas a las dudas operativas más comunes.</p>
          </div>
        </div>

        <div class="divide-y divide-slate-100">
          @for (faq of faqs; track faq.question; let i = $index) {
            <div class="py-4">
              <button
                (click)="toggleFaq(i)"
                class="w-full flex items-center justify-between text-left gap-4 group cursor-pointer focus:outline-none"
              >
                <span class="font-bold text-sm text-slate-800 group-hover:text-blue-600 transition flex items-center gap-2.5">
                  <span class="text-blue-600 font-extrabold text-xs">Q:</span>
                  {{ faq.question }}
                </span>
                <span
                  class="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 text-xs font-bold group-hover:bg-blue-100 group-hover:text-blue-700 transition shrink-0"
                >
                  {{ faq.isOpen ? '▲' : '▼' }}
                </span>
              </button>

              @if (faq.isOpen) {
                <div class="mt-3 pl-6 pr-2 text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50/70 p-4 rounded-2xl border border-slate-100 animate-in fade-in duration-150">
                  {{ faq.answer }}
                </div>
              }
            </div>
          }
        </div>
      </div>

      <!-- 7. Support / Contact Card -->
      <div class="bg-gradient-to-r from-blue-50 to-indigo-50/50 rounded-3xl border border-blue-200/80 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xs">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-2xl shadow-md">
            ⚖️
          </div>
          <div>
            <h3 class="text-base font-bold text-slate-900">¿Tienes dudas adicionales o necesitas soporte técnico?</h3>
            <p class="text-xs text-slate-600 mt-0.5">El equipo de administración del Estudio Villoria está disponible para asistirte.</p>
          </div>
        </div>

        <a
          routerLink="/complexes"
          class="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow transition whitespace-nowrap"
        >
          Volver a Complejos
        </a>
      </div>

    </div>
  `,
})
export class HelpComponent {
  searchQuery = '';
  selectedCategory = signal<string>('all');
  activeModalTutorial = signal<Tutorial | null>(null);
  currentStepIndex = signal<number>(0);

  categories = [
    { id: 'all', label: 'Todos', icon: 'sparkles' },
    { id: 'complexes', label: 'Complejos y Edificios', icon: 'building' },
    { id: 'units', label: 'Unidades y Deptos', icon: 'door' },
    { id: 'contracts', label: 'Contratos e Inquilinos', icon: 'contract' },
    { id: 'payments', label: 'Comprobantes y Recibos', icon: 'card' },
    { id: 'alerts', label: 'Alertas y Vencimientos', icon: 'bell' },
    { id: 'settings', label: 'Configuración e Índices', icon: 'settings' },
  ];

  tutorials: Tutorial[] = [
    {
      id: 'create-complex',
      title: 'Cómo cargar un nuevo complejo o edificio',
      category: 'complexes',
      categoryLabel: 'Complejos y Edificios',
      icon: 'building',
      estimatedMinutes: 2,
      difficulty: 'Básico',
      summary: 'Aprende a registrar un nuevo edificio, complejo de departamentos o casa con su dirección, ciudad y descripción general.',
      tags: ['complejo', 'edificio', 'nuevo', 'alta', 'propiedad'],
      actionLink: '/complexes',
      actionText: 'Ir a Complejos',
      proTip: 'Usa un Alias claro como "Edificio Los Paraísos" o "Casa Piedras" para identificarlo rápidamente en el buscador.',
      steps: [
        {
          title: 'Acceder a la sección de Complejos',
          description: 'En el menú lateral izquierdo, haz clic en "Complejos y Unidades" (o ingresa a la pantalla principal).',
          badgeText: 'Paso 1',
        },
        {
          title: 'Hacer clic en el botón "+ Nuevo Complejo"',
          description: 'En la esquina superior derecha encontrarás el botón azul "+ Nuevo Complejo". Al presionarlo se abrirá la ventana modal de carga.',
          visualType: 'complex_create',
          highlight: 'Debes tener permisos de Administrador o Gestor para dar de alta nuevos complejos.',
        },
        {
          title: 'Completar los datos requeridos',
          description: 'Ingresa el Alias (nombre identificatorio), Dirección exacta (ej. Piedras 2154), Ciudad (ej. Villa María), Barrio y una breve descripción de referencia.',
          visualType: 'complex_create',
        },
        {
          title: 'Guardar y verificar en la lista',
          description: 'Haz clic en "Guardar Complejo". El nuevo complejo aparecerá inmediatamente en la cuadrícula listo para agregarle unidades.',
          badgeText: 'Finalizado',
        },
      ],
    },
    {
      id: 'create-unit',
      title: 'Cómo cargar un departamento o unidad dentro de un complejo',
      category: 'units',
      categoryLabel: 'Unidades y Departamentos',
      icon: 'door',
      estimatedMinutes: 3,
      difficulty: 'Básico',
      summary: 'Crea departamentos, locales o casas dentro de un complejo existente, definiendo identificador, ambientes, metros y comodidades.',
      tags: ['departamento', 'unidad', 'alta', 'ambientes', 'cochera'],
      actionLink: '/complexes',
      actionText: 'Ir a Complejos',
      proTip: 'Si la unidad tiene cochera asignada o permite mascotas, indícalo explícitamente para responder rápido a consultas de inquilinos.',
      steps: [
        {
          title: 'Abrir el complejo deseado',
          description: 'En la lista principal de complejos, haz clic en la tarjeta del edificio donde se encuentra la unidad a registrar.',
          badgeText: 'Paso 1',
        },
        {
          title: 'Hacer clic en "+ Nueva Unidad"',
          description: 'Dentro del detalle del complejo, presiona el botón azul "+ Nueva Unidad" ubicado en la barra de acciones superior.',
          visualType: 'unit_create',
        },
        {
          title: 'Ingresar datos de la unidad',
          description: 'Completa Identificador (ej. "Dpto 2B"), Tipo de Inmueble, Ambientes, Dormitorios, Baños, Superficie m², Cochera y Mascotas.',
          visualType: 'unit_create',
        },
        {
          title: 'Confirmar alta',
          description: 'Presiona "Guardar Unidad". La nueva propiedad quedará registrada en estado "DISPONIBLE", lista para asociarle un contrato de alquiler.',
          badgeText: 'Finalizado',
        },
      ],
    },
    {
      id: 'edit-entity',
      title: 'Cómo modificar atributos de una unidad o complejo',
      category: 'units',
      categoryLabel: 'Unidades y Departamentos',
      icon: 'pencil',
      estimatedMinutes: 2,
      difficulty: 'Básico',
      summary: 'Modifica cualquier dato existente como dirección, alias, número de ambientes, servicios, notas o características físicas.',
      tags: ['modificar', 'editar', 'atributos', 'actualizar', 'datos'],
      actionLink: '/complexes',
      actionText: 'Ir a Complejos',
      proTip: 'Puedes editar las notas privadas de una unidad para recordar detalles de inventario o mantenimientos pasados.',
      steps: [
        {
          title: 'Localizar el elemento a modificar',
          description: 'Para un Complejo: En la tarjeta principal haz clic en el botón de edición (lápiz) abajo a la derecha.\nPara una Unidad: Ingresa a la unidad y busca el botón "Editar Unidad" en su encabezado.',
          visualType: 'attribute_edit',
        },
        {
          title: 'Realizar los cambios necesarios',
          description: 'Se abrirá el formulario con los valores actuales cargados. Modifica los campos que desees actualizar (superficie, cochera, descripción, etc.).',
          visualType: 'attribute_edit',
        },
        {
          title: 'Guardar actualización',
          description: 'Presiona "Guardar Cambios". La información se refrescará inmediatamente sin necesidad de recargar la página.',
          badgeText: 'Finalizado',
        },
      ],
    },
    {
      id: 'upload-voucher',
      title: 'Cómo cargar un comprobante de pago y liquidar mora',
      category: 'payments',
      categoryLabel: 'Comprobantes y Pagos',
      icon: 'card',
      estimatedMinutes: 3,
      difficulty: 'Intermedio',
      summary: 'Registra los pagos y transferencias bancarias de los inquilinos, adjunta fotos/PDF del comprobante y actualiza su estado de conciliación.',
      tags: ['comprobante', 'pago', 'transferencia', 'voucher', 'aprobar'],
      actionLink: '/complexes',
      actionText: 'Ver Unidades',
      proTip: 'Al subir un comprobante, el sistema te permite dejarlo en "Pendiente" y luego marcarlo como "Verificado" una vez acreditado en la cuenta bancaria.',
      steps: [
        {
          title: 'Ingresar a la Unidad del inquilino',
          description: 'Accede a la unidad correspondiente y haz clic en la pestaña "Comprobantes / Pagos".',
          badgeText: 'Paso 1',
        },
        {
          title: 'Hacer clic en "Subir Comprobante"',
          description: 'Presiona el botón "+ Subir Comprobante" para abrir el modal de registro de pago.',
          visualType: 'receipt_voucher',
        },
        {
          title: 'Adjuntar el archivo e ingresar el monto',
          description: 'Selecciona la imagen o archivo PDF de la transferencia. Ingresa el Monto pagado, la Fecha de Pago y el Método (Transferencia bancaria, Efectivo o Cheque).',
          visualType: 'receipt_voucher',
          highlight: 'Puedes previsualizar el comprobante en tamaño completo o descargarlo en cualquier momento.',
        },
        {
          title: 'Verificar y conciliar el pago',
          description: 'Una vez confirmada la acreditación en el banco, cambia el estado del comprobante a "Verificado". Esto impactará en el balance del inquilino.',
        },
      ],
    },
    {
      id: 'create-contract',
      title: 'Cómo crear o renovar un contrato de alquiler',
      category: 'contracts',
      categoryLabel: 'Contratos e Inquilinos',
      icon: 'contract',
      estimatedMinutes: 4,
      difficulty: 'Intermedio',
      summary: 'Configura un contrato con inquilino, garantes, monto mensual, día de vencimiento, frecuencia de ajuste (ej: cuatrimestral) e índice IPC / ICL.',
      tags: ['contrato', 'inquilino', 'ipc', 'ajuste', 'renovacion', 'garantes'],
      actionLink: '/complexes',
      actionText: 'Ver Unidades',
      proTip: 'Configura la alerta con 30 días de anticipación para que el sistema te avise automáticamente antes de que venza el contrato.',
      steps: [
        {
          title: 'Ir a la pestaña "Contrato" en la Unidad',
          description: 'Dentro del detalle de la unidad seleccionada, haz clic en la primera pestaña "Contrato".',
          badgeText: 'Paso 1',
        },
        {
          title: 'Hacer clic en "Nuevo Contrato" o "Renovar"',
          description: 'Si la unidad está disponible verás el botón "Nuevo Contrato". Si ya tiene uno próximo a vencer, verás "Renovar Contrato".',
          visualType: 'contract_create',
        },
        {
          title: 'Cargar datos del Inquilino y Garantes',
          description: 'Completa Nombre completo, DNI/CUIT, Teléfono de contacto, Correo electrónico y datos de los garantes.',
        },
        {
          title: 'Definir condiciones económicas y de ajuste',
          description: 'Ingresa la Fecha de Inicio y Fin, Monto Base del alquiler, Día de pago límite (ej. día 10), Frecuencia de Ajuste (Trimestral, Cuatrimestral, Semestral, Anual) y Tipo de Índice (IPC, ICL, CAC o Fijo %).',
          visualType: 'contract_create',
          highlight: 'El sistema calculará automáticamente los aumentos periódicos utilizando la tabla de índices cargada en Configuración.',
        },
        {
          title: 'Confirmar y Activar',
          description: 'Al guardar, la unidad pasará automáticamente a estado "Alquilado" y el inquilino quedará registrado.',
        },
      ],
    },
    {
      id: 'generate-receipt',
      title: 'Cómo emitir e imprimir recibos de pago oficiales',
      category: 'payments',
      categoryLabel: 'Comprobantes y Pagos',
      icon: 'receipt',
      estimatedMinutes: 3,
      difficulty: 'Básico',
      summary: 'Genera recibos formales con el membrete y logo del Estudio Villoria, desglosando alquiler, agua, expensas e intereses por mora.',
      tags: ['recibo', 'imprimir', 'factura', 'expensas', 'agua', 'intereses'],
      actionLink: '/complexes',
      actionText: 'Ver Unidades',
      proTip: 'Puedes editar los conceptos secundarios (como Agua/Cloacas o Expensas) directamente antes de imprimir sin alterar el contrato base.',
      steps: [
        {
          title: 'Hacer clic en "Generar Recibo"',
          description: 'En el detalle de la unidad (arriba a la derecha) presiona el botón "Generar Recibo".',
          visualType: 'receipt_print',
        },
        {
          title: 'Revisar y ajustar conceptos',
          description: 'Verifica el período a cobrar (ej. "Agosto 2026"), fecha de emisión, valores de Agua/Cloacas, Expensas o impuestos adicionales. El total se calculará de forma automática.',
          visualType: 'receipt_print',
        },
        {
          title: 'Previsualizar e Imprimir',
          description: 'Observa la vista previa con el formato oficial del Estudio Villoria. Presiona "Imprimir Recibo" para imprimir en papel o guardar como PDF.',
        },
        {
          title: 'Guardar en Historial',
          description: 'Haz clic en "Guardar en Historial" para que quede asentado en la pestaña de Recibos de la unidad con su número correlativo.',
        },
      ],
    },
    {
      id: 'alerts-panel',
      title: 'Cómo gestionar el Panel de Alertas y Vencimientos',
      category: 'alerts',
      categoryLabel: 'Alertas y Vencimientos',
      icon: 'bell',
      estimatedMinutes: 2,
      difficulty: 'Básico',
      summary: 'Supervisa los contratos que vencen en los próximos 30 días, los ajustes de IPC pendientes y los meses adeudados con envío de reportes por email.',
      tags: ['alertas', 'vencimientos', 'morosidad', 'notificaciones', 'email'],
      actionLink: '/alerts',
      actionText: 'Ir a Alertas',
      proTip: 'Utiliza el botón "Enviar Resumen por Email" para recibir un consolidado matutino en tu bandeja de entrada.',
      steps: [
        {
          title: 'Ingresar al "Panel de Alertas"',
          description: 'Selecciona "Panel de Alertas" en el menú de navegación lateral.',
          badgeText: 'Paso 1',
        },
        {
          title: 'Revisar las tarjetas de resumen métrico',
          description: 'Observa la cantidad de contratos por vencer, ajustes de IPC pendientes de aplicar, y el total de deuda acumulada.',
          visualType: 'alerts_panel',
        },
        {
          title: 'Tomar acciones directas',
          description: 'Cada fila te permite hacer clic en el enlace del complejo/unidad para renovar el contrato o registrar un cobro de forma inmediata.',
        },
      ],
    },
    {
      id: 'settings-indices',
      title: 'Cómo configurar la Inmobiliaria y cargar índices (IPC / ICL)',
      category: 'settings',
      categoryLabel: 'Configuración e Índices',
      icon: 'settings',
      estimatedMinutes: 3,
      difficulty: 'Avanzado',
      summary: 'Sube el logo de la inmobiliaria para los recibos, configura la tasa de interés punitorio y actualiza la tabla de coeficientes IPC/ICL.',
      tags: ['configuracion', 'logo', 'indices', 'ipc', 'icl', 'intereses'],
      actionLink: '/settings',
      actionText: 'Ir a Configuración',
      proTip: 'Mantener la tabla de índices actualizada mes a mes garantiza que todos los contratos calculen el monto exacto de aumento.',
      steps: [
        {
          title: 'Acceder a "Configuración"',
          description: 'En el menú lateral, bajo la sección de Administración, haz clic en "Configuración" (requiere rol Administrador).',
          badgeText: 'Paso 1',
        },
        {
          title: 'Subir Logo y Datos de la Inmobiliaria',
          description: 'Adjunta una imagen PNG o JPG de tu logotipo y completa nombre, CUIT, dirección, teléfono y tasa de interés punitorio por día de mora.',
          visualType: 'settings_config',
        },
        {
          title: 'Actualizar Tabla de Índices Históricos',
          description: 'En la sección de Índices, ingresa el valor oficial del mes para IPC o ICL publicado por el INDEC / BCRA.',
          visualType: 'settings_config',
        },
        {
          title: 'Guardar configuración',
          description: 'Presiona "Guardar Configuración". Los nuevos datos y logos se aplicarán a todas las emisiones futuras de recibos.',
        },
      ],
    },
  ];

  faqs: FaqItem[] = [
    {
      question: '¿Qué formatos de archivos se admiten para los comprobantes de pago?',
      answer: 'Se admiten archivos en formato PDF, PNG, JPG y JPEG con un tamaño máximo recomendado de hasta 10 MB por comprobante.',
      category: 'payments',
    },
    {
      question: '¿Cómo se calculan los intereses punitorios por mora en los recibos?',
      answer: 'El sistema calcula los días transcurridos desde el día límite de pago (por defecto el día 10 del mes) hasta la fecha de emisión del recibo, multiplicando por la tasa diaria configurada en los Parámetros del Sistema.',
      category: 'payments',
    },
    {
      question: '¿Qué ocurre al eliminar una unidad o complejo?',
      answer: 'Por seguridad contable y trazabilidad, no se permite eliminar un complejo o unidad si posee contratos o pagos activos. Primero debes cancelar o finalizar los contratos asociados.',
      category: 'units',
    },
    {
      question: '¿Cómo sabe el sistema cuándo vence un contrato o aumento?',
      answer: 'El sistema evalúa automáticamente todos los días las fechas de inicio, finalización y período de ajuste de cada contrato activo, notificándote en el Panel de Alertas cuando faltan 30 días o menos.',
      category: 'alerts',
    },
    {
      question: '¿Quiénes pueden modificar la información del sistema?',
      answer: 'Los usuarios con rol "Admin Principal", "Admin" y "Gestor" tienen permisos de edición y carga. Los usuarios con rol "Consulta" solo pueden visualizar y generar reportes sin alterar registros.',
      category: 'settings',
    },
  ];

  filteredTutorials = computed(() => {
    const q = this.searchQuery.toLowerCase().trim();
    const cat = this.selectedCategory();

    return this.tutorials.filter((tut) => {
      const matchesCat = cat === 'all' || tut.category === cat;
      if (!matchesCat) return false;

      if (!q) return true;

      return (
        tut.title.toLowerCase().includes(q) ||
        tut.summary.toLowerCase().includes(q) ||
        tut.categoryLabel.toLowerCase().includes(q) ||
        tut.tags.some((t) => t.toLowerCase().includes(q)) ||
        tut.steps.some((s) => s.title.toLowerCase().includes(q) || s.description.toLowerCase().includes(q))
      );
    });
  });

  getCategoryCount(categoryId: string): number {
    if (categoryId === 'all') return this.tutorials.length;
    return this.tutorials.filter((t) => t.category === categoryId).length;
  }

  openInteractiveModal(tutorial: Tutorial) {
    this.activeModalTutorial.set(tutorial);
    this.currentStepIndex.set(0);
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }
  }

  closeInteractiveModal() {
    this.activeModalTutorial.set(null);
    this.currentStepIndex.set(0);
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
  }

  ngOnDestroy() {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
  }

  nextStep() {
    const current = this.currentStepIndex();
    const tut = this.activeModalTutorial();
    if (tut && current < tut.steps.length - 1) {
      this.currentStepIndex.set(current + 1);
    }
  }

  prevStep() {
    const current = this.currentStepIndex();
    if (current > 0) {
      this.currentStepIndex.set(current - 1);
    }
  }

  toggleFaq(index: number) {
    this.faqs[index].isOpen = !this.faqs[index].isOpen;
  }
}
