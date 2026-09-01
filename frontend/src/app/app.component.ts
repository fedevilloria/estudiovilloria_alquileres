import { Component, HostListener, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { NavbarComponent } from './shared/components/navbar.component';
import { SidebarComponent } from './shared/components/sidebar.component';
import { ToastContainerComponent } from './shared/components/toast-container.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    NavbarComponent,
    SidebarComponent,
    ToastContainerComponent,
  ],
  template: `
    <div class="min-h-screen flex flex-col bg-slate-100 text-slate-900">
      <!-- Navbar (Sticky at top when authenticated) -->
      @if (authService.isAuthenticated()) {
        <app-navbar (toggleSidebar)="toggleSidebar()"></app-navbar>
      }

      <div class="flex flex-1 relative min-h-0">
        <!-- Sidebar (only shown when authenticated) -->
        @if (authService.isAuthenticated()) {
          <app-sidebar
            [isOpen]="isSidebarOpen()"
            (closeSidebar)="isSidebarOpen.set(false)"
          ></app-sidebar>
        }

        <!-- Main Content Area - Full width with clean responsive padding -->
        <main class="flex-1 p-4 sm:p-6 lg:p-8 w-full overflow-x-hidden min-w-0 transition-all duration-300">
          <router-outlet></router-outlet>
        </main>
      </div>

      <!-- Toast Container -->
      <app-toast-container></app-toast-container>
    </div>
  `,
})
export class AppComponent {
  authService = inject(AuthService);
  isSidebarOpen = signal(typeof window !== 'undefined' ? window.innerWidth >= 1024 : true);

  toggleSidebar() {
    this.isSidebarOpen.update((open) => !open);
  }
}
