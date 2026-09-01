import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span
      class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
      [ngClass]="getBadgeClass()"
    >
      @if (dot) {
        <span class="w-1.5 h-1.5 mr-1.5 rounded-full" [ngClass]="getDotClass()"></span>
      }
      {{ label || text }}
    </span>
  `,
})
export class BadgeComponent {
  @Input() type: 'rented' | 'vacant' | 'on_time' | 'late' | 'pending' | 'role_admin' | 'role_consulta' | 'role_gestor' | 'custom' = 'custom';
  @Input() text: string = '';
  @Input() label: string = '';
  @Input() dot: boolean = false;
  @Input() customClass: string = 'bg-slate-100 text-slate-700 border border-slate-200';

  getBadgeClass(): string {
    switch (this.type) {
      case 'rented':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'vacant':
        return 'bg-slate-100 text-slate-600 border border-slate-200';
      case 'on_time':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'late':
        return 'bg-amber-50 text-amber-800 border border-amber-300';
      case 'pending':
        return 'bg-rose-50 text-rose-700 border border-rose-200';
      case 'role_admin':
        return 'bg-indigo-50 text-indigo-700 border border-indigo-200';
      case 'role_gestor':
        return 'bg-blue-50 text-blue-700 border border-blue-200';
      case 'role_consulta':
        return 'bg-slate-100 text-slate-600 border border-slate-200';
      default:
        return this.customClass;
    }
  }

  getDotClass(): string {
    switch (this.type) {
      case 'rented':
      case 'on_time':
        return 'bg-emerald-500';
      case 'vacant':
      case 'role_consulta':
        return 'bg-slate-400';
      case 'late':
        return 'bg-amber-500';
      case 'pending':
        return 'bg-rose-500';
      case 'role_admin':
        return 'bg-indigo-500';
      case 'role_gestor':
        return 'bg-blue-500';
      default:
        return 'bg-slate-500';
    }
  }
}
