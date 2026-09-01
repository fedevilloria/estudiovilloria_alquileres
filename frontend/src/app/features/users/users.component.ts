import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UsersService } from '../../core/services/api.services';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { ModalComponent } from '../../shared/components/modal.component';
import { Role, User, UserStatus } from '../../core/models/models';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  template: `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Gestión de Usuarios y Permisos</h1>
          <p class="text-sm text-slate-500 mt-1">Administra los usuarios del sistema interno, sus roles y accesos</p>
        </div>

        @if (authService.isAdmin()) {
          <button
            (click)="openInviteModal()"
            class="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow-md transition"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
            Invitar / Agregar Usuario
          </button>
        }
      </div>

      <!-- Users Table -->
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
              <tr>
                <th class="py-3.5 px-4">Usuario / Nombre</th>
                <th class="py-3.5 px-4">Email</th>
                <th class="py-3.5 px-4">Rol del Sistema</th>
                <th class="py-3.5 px-4">Estado</th>
                <th class="py-3.5 px-4">Fecha Alta</th>
                @if (authService.isAdmin()) {
                  <th class="py-3.5 px-4 text-right">Acciones</th>
                }
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (user of users(); track user.id) {
                <tr class="hover:bg-slate-50/60 transition">
                  <td class="py-3 px-4 font-bold text-slate-900 flex items-center gap-2">
                    <div class="w-7 h-7 rounded-full bg-slate-200 text-slate-700 font-black flex items-center justify-center text-xs">
                      {{ (user.name || 'U').charAt(0).toUpperCase() }}
                    </div>
                    <span>{{ user.name }}</span>
                    @if (user.id === authService.currentUser()?.id) {
                      <span class="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-normal">(Tú)</span>
                    }
                  </td>
                  <td class="py-3 px-4 text-slate-600 font-mono">{{ user.email }}</td>
                  <td class="py-3 px-4">
                    <span
                      class="px-2 py-0.5 text-xs font-semibold rounded-md border"
                      [ngClass]="{
                        'bg-purple-50 text-purple-700 border-purple-200': user.role === 'ADMIN_PRINCIPAL',
                        'bg-blue-50 text-blue-700 border-blue-200': user.role === 'ADMIN',
                        'bg-emerald-50 text-emerald-700 border-emerald-200': user.role === 'GESTOR',
                        'bg-slate-100 text-slate-600 border-slate-200': user.role === 'CONSULTA'
                      }"
                    >
                      {{ getRoleLabel(user.role) }}
                    </span>
                  </td>
                  <td class="py-3 px-4">
                    <span
                      class="px-2 py-0.5 rounded-full text-[10px] font-bold"
                      [ngClass]="{
                        'bg-emerald-100 text-emerald-800': user.status === 'ACTIVE',
                        'bg-amber-100 text-amber-800': user.status === 'PENDING_VERIFICATION',
                        'bg-rose-100 text-rose-800': user.status === 'BLOCKED' || user.status === 'DISABLED'
                      }"
                    >
                      {{ user.status === 'ACTIVE' ? 'Activo' : (user.status === 'PENDING_VERIFICATION' ? 'Pendiente Verificación' : 'Inactivo') }}
                    </span>
                  </td>
                  <td class="py-3 px-4 text-slate-500">{{ user.createdAt | date:'dd/MM/yyyy' }}</td>
                  
                  @if (authService.isAdmin()) {
                    <td class="py-3 px-4 text-right space-x-2">
                      <button
                        (click)="openEditModal(user)"
                        class="text-blue-600 hover:text-blue-800 font-bold"
                      >
                        Editar
                      </button>
                      @if (authService.isAdminPrincipal() && user.id !== authService.currentUser()?.id) {
                        <button
                          (click)="deleteUser(user)"
                          class="text-rose-600 hover:text-rose-800 font-bold"
                        >
                          Eliminar
                        </button>
                      }
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Invite User Modal -->
    <app-modal
      [isOpen]="isInviteModalOpen"
      title="Invitar Nuevo Usuario"
      (close)="isInviteModalOpen = false"
    >
      <form class="space-y-4" (ngSubmit)="saveInvite()">
        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Nombre Completo *</label>
          <input
            type="text"
            [(ngModel)]="inviteData.name"
            name="name"
            required
            placeholder="Ej: Laura Gómez"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Correo Electrónico *</label>
          <input
            type="email"
            [(ngModel)]="inviteData.email"
            name="email"
            required
            placeholder="usuario@inmobiliaria.com"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Rol en el Sistema *</label>
          <select
            [(ngModel)]="inviteData.role"
            name="role"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
          >
            <option value="CONSULTA">Consulta (Solo Lectura: ve inmuebles y recibos, no puede editar)</option>
            <option value="GESTOR">Gestor (Carga comprobantes, reparaciones y emite recibos)</option>
            <option value="ADMIN">Administrador (Acceso total, contratos, inmuebles y usuarios)</option>
            @if (authService.isAdminPrincipal()) {
              <option value="ADMIN_PRINCIPAL">Administrador Principal (Dueño de cuenta)</option>
            }
          </select>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Contraseña Inicial (Opcional)</label>
          <input
            type="text"
            [(ngModel)]="inviteData.initialPassword"
            name="initialPassword"
            placeholder="Dejar vacío para generar clave aleatoria segura"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        <div class="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button type="button" (click)="isInviteModalOpen = false" class="px-4 py-2 text-sm text-slate-600">Cancelar</button>
          <button type="submit" [disabled]="isSaving()" class="px-5 py-2 bg-blue-600 text-white font-bold rounded-xl text-sm disabled:opacity-50">
            {{ isSaving() ? 'Enviando...' : 'Enviar Invitación' }}
          </button>
        </div>
      </form>
    </app-modal>

    <!-- Edit User Modal -->
    <app-modal
      [isOpen]="isEditModalOpen"
      title="Editar Usuario y Rol"
      (close)="isEditModalOpen = false"
    >
      <form class="space-y-4" (ngSubmit)="saveEdit()">
        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Nombre</label>
          <input
            type="text"
            [(ngModel)]="editData.name"
            name="editName"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Rol</label>
          <select
            [(ngModel)]="editData.role"
            name="editRole"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
          >
            <option value="CONSULTA">Consulta (Solo Lectura)</option>
            <option value="GESTOR">Gestor</option>
            <option value="ADMIN">Administrador</option>
            @if (authService.isAdminPrincipal()) {
              <option value="ADMIN_PRINCIPAL">Administrador Principal</option>
            }
          </select>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Estado de Acceso</label>
          <select
            [(ngModel)]="editData.status"
            name="editStatus"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
          >
            <option value="ACTIVE">Activo</option>
            <option value="BLOCKED">Bloqueado / Suspendido</option>
            <option value="DISABLED">Deshabilitado</option>
          </select>
        </div>

        <div class="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button type="button" (click)="isEditModalOpen = false" class="px-4 py-2 text-sm text-slate-600">Cancelar</button>
          <button type="submit" [disabled]="isSaving()" class="px-5 py-2 bg-blue-600 text-white font-bold rounded-xl text-sm disabled:opacity-50">
            Actualizar Usuario
          </button>
        </div>
      </form>
    </app-modal>
  `,
})
export class UsersComponent implements OnInit {
  authService = inject(AuthService);
  private usersService = inject(UsersService);
  private toastService = inject(ToastService);

  users = signal<User[]>([]);
  isLoading = signal(true);
  isSaving = signal(false);

  isInviteModalOpen = false;
  isEditModalOpen = false;
  editingUserId: string | null = null;

  inviteData = {
    name: '',
    email: '',
    role: 'CONSULTA' as Role,
    initialPassword: '',
  };

  editData = {
    name: '',
    role: 'CONSULTA' as Role,
    status: 'ACTIVE' as UserStatus,
  };

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.isLoading.set(true);
    this.usersService.getAll().subscribe({
      next: (data) => {
        this.users.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
        this.toastService.error('Error al cargar usuarios');
      },
    });
  }

  openInviteModal() {
    this.inviteData = {
      name: '',
      email: '',
      role: 'CONSULTA',
      initialPassword: '',
    };
    this.isInviteModalOpen = true;
  }

  saveInvite() {
    if (!this.inviteData.name || !this.inviteData.email) {
      this.toastService.error('El nombre y el correo son obligatorios');
      return;
    }

    this.isSaving.set(true);
    this.usersService.invite(this.inviteData).subscribe({
      next: (res) => {
        this.isSaving.set(false);
        this.isInviteModalOpen = false;
        this.toastService.success(res.message || 'Usuario invitado correctamente');
        this.loadUsers();
      },
      error: (err) => {
        this.isSaving.set(false);
        this.toastService.error(err.error?.message || 'Error al invitar usuario');
      },
    });
  }

  openEditModal(user: User) {
    this.editingUserId = user.id;
    this.editData = {
      name: user.name,
      role: user.role,
      status: user.status,
    };
    this.isEditModalOpen = true;
  }

  saveEdit() {
    if (!this.editingUserId) return;

    this.isSaving.set(true);
    this.usersService.update(this.editingUserId, this.editData).subscribe({
      next: () => {
        this.isSaving.set(false);
        this.isEditModalOpen = false;
        this.toastService.success('Usuario actualizado');
        this.loadUsers();
      },
      error: (err) => {
        this.isSaving.set(false);
        this.toastService.error(err.error?.message || 'Error al actualizar');
      },
    });
  }

  deleteUser(user: User) {
    if (confirm(`¿Estás seguro de eliminar al usuario ${user.name} (${user.email})?`)) {
      this.usersService.delete(user.id).subscribe({
        next: () => {
          this.toastService.success('Usuario eliminado');
          this.loadUsers();
        },
        error: (err) => {
          this.toastService.error(err.error?.message || 'Error al eliminar usuario');
        },
      });
    }
  }

  getRoleLabel(role: Role): string {
    switch (role) {
      case 'ADMIN_PRINCIPAL': return 'Admin Principal';
      case 'ADMIN': return 'Administrador';
      case 'GESTOR': return 'Gestor';
      case 'CONSULTA': return 'Solo Lectura';
      default: return role;
    }
  }
}
