import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Auth routes
  {
    path: 'auth/login',
    loadComponent: () => import('./features/auth/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'auth/forgot-password',
    loadComponent: () => import('./features/auth/forgot-password.component').then((m) => m.ForgotPasswordComponent),
  },
  {
    path: 'auth/reset-password',
    loadComponent: () => import('./features/auth/reset-password.component').then((m) => m.ResetPasswordComponent),
  },
  {
    path: 'auth/verify-email',
    loadComponent: () => import('./features/auth/verify-email.component').then((m) => m.VerifyEmailComponent),
  },

  // Main App routes (HOME is /complexes)
  {
    path: 'complexes',
    canActivate: [authGuard],
    loadComponent: () => import('./features/complexes/complexes-list.component').then((m) => m.ComplexesListComponent),
  },
  {
    path: 'complexes/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./features/complexes/complex-detail.component').then((m) => m.ComplexDetailComponent),
  },
  {
    path: 'units/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./features/units/unit-detail.component').then((m) => m.UnitDetailComponent),
  },
  {
    path: 'alerts',
    canActivate: [authGuard],
    loadComponent: () => import('./features/alerts/alerts.component').then((m) => m.AlertsComponent),
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
  },
  {
    path: 'users',
    canActivate: [authGuard, roleGuard(['ADMIN', 'ADMIN_PRINCIPAL'])],
    loadComponent: () => import('./features/users/users.component').then((m) => m.UsersComponent),
  },
  {
    path: 'settings',
    canActivate: [authGuard, roleGuard(['ADMIN', 'ADMIN_PRINCIPAL'])],
    loadComponent: () => import('./features/settings/settings.component').then((m) => m.SettingsComponent),
  },
  {
    path: 'help',
    canActivate: [authGuard],
    loadComponent: () => import('./features/help/help.component').then((m) => m.HelpComponent),
  },

  // Fallback and root redirects to HOME (/complexes)
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'complexes',
  },
  {
    path: '**',
    redirectTo: 'complexes',
  },
];
