import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, Role, User } from '../models/models';
import { ToastService } from './toast.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  private http = inject(HttpClient);
  private router = inject(Router);
  private toastService = inject(ToastService);

  // Maximum active session duration: 1 hour (1 hora)
  private readonly SESSION_DURATION_MS = 60 * 60 * 1000;
  private logoutTimer?: any;

  currentUser = signal<User | null>(this.getInitialUser());
  accessToken = signal<string | null>(this.getInitialToken());

  isAuthenticated = computed(() => !!this.currentUser() && !!this.accessToken());
  role = computed(() => this.currentUser()?.role || null);

  isAdminPrincipal = computed(() => this.role() === 'ADMIN_PRINCIPAL');
  isAdmin = computed(() => this.role() === 'ADMIN' || this.role() === 'ADMIN_PRINCIPAL');
  isGestor = computed(() => this.role() === 'GESTOR');
  canEdit = computed(() => this.role() === 'ADMIN_PRINCIPAL' || this.role() === 'ADMIN' || this.role() === 'GESTOR');
  isReadOnly = computed(() => this.role() === 'CONSULTA');

  constructor() {
    this.cleanLegacyLocalStorage();
    if (this.isSessionExpired()) {
      this.clearSessionData();
    } else {
      this.scheduleAutoLogout();
    }
  }

  private cleanLegacyLocalStorage() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      localStorage.removeItem('loginTimestamp');
    }
  }

  private isSessionExpired(): boolean {
    if (typeof window === 'undefined') return false;
    const token = sessionStorage.getItem('accessToken');
    if (!token) return false;
    const timestampStr = sessionStorage.getItem('loginTimestamp');
    if (!timestampStr) return true;
    const loginTime = parseInt(timestampStr, 10);
    if (isNaN(loginTime)) return true;
    return Date.now() - loginTime >= this.SESSION_DURATION_MS;
  }

  private scheduleAutoLogout() {
    if (typeof window === 'undefined') return;
    if (this.logoutTimer) {
      clearTimeout(this.logoutTimer);
      this.logoutTimer = undefined;
    }

    const timestampStr = sessionStorage.getItem('loginTimestamp');
    if (!timestampStr || !this.accessToken()) return;

    const loginTime = parseInt(timestampStr, 10);
    if (isNaN(loginTime)) return;

    const remaining = this.SESSION_DURATION_MS - (Date.now() - loginTime);
    if (remaining <= 0) {
      this.logout(true);
    } else {
      this.logoutTimer = setTimeout(() => {
        this.logout(true);
      }, remaining);
    }
  }

  login(credentials: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap((res) => {
        this.setSession(res);
      }),
    );
  }

  register(data: { email: string; name: string; password: string; role?: Role }): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, data);
  }

  verifyEmail(token: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/verify-email?token=${token}`);
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/forgot-password`, { email });
  }

  resetPassword(data: { token: string; newPassword: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/reset-password`, data);
  }

  refreshToken(): Observable<AuthResponse> {
    if (this.isSessionExpired()) {
      this.logout(true);
      return throwError(() => new Error('Session expired'));
    }

    const storedRefresh = typeof window !== 'undefined' ? sessionStorage.getItem('refreshToken') : null;
    return this.http.post<AuthResponse>(`${this.apiUrl}/refresh`, { refreshToken: storedRefresh }).pipe(
      tap((res) => {
        this.setSession(res, false);
      }),
      catchError((err) => {
        this.logout();
        return throwError(() => err);
      }),
    );
  }

  logout(dueToTimeout = false) {
    if (this.logoutTimer) {
      clearTimeout(this.logoutTimer);
      this.logoutTimer = undefined;
    }

    const storedRefresh = typeof window !== 'undefined' ? sessionStorage.getItem('refreshToken') : null;
    if (storedRefresh) {
      this.http.post(`${this.apiUrl}/logout`, { refreshToken: storedRefresh }).subscribe({
        error: () => {},
        complete: () => {},
      });
    }

    this.clearSessionData();

    if (dueToTimeout) {
      this.toastService.warning('Tu sesión ha expirado (límite de 1 hora). Por favor, valida tu identidad iniciando sesión.');
    }

    this.router.navigate(['/auth/login']);
  }

  private clearSessionData() {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('accessToken');
      sessionStorage.removeItem('refreshToken');
      sessionStorage.removeItem('user');
      sessionStorage.removeItem('loginTimestamp');
    }
    this.currentUser.set(null);
    this.accessToken.set(null);
  }

  private setSession(authRes: AuthResponse, isNewLogin = true) {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('accessToken', authRes.accessToken);
      if (authRes.refreshToken) {
        sessionStorage.setItem('refreshToken', authRes.refreshToken);
      }
      sessionStorage.setItem('user', JSON.stringify(authRes.user));
      if (isNewLogin || !sessionStorage.getItem('loginTimestamp')) {
        sessionStorage.setItem('loginTimestamp', Date.now().toString());
      }
    }
    this.accessToken.set(authRes.accessToken);
    this.currentUser.set(authRes.user);
    this.scheduleAutoLogout();
  }

  private getInitialUser(): User | null {
    if (typeof window === 'undefined') return null;
    if (this.isSessionExpired()) {
      return null;
    }
    const raw = sessionStorage.getItem('user');
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  private getInitialToken(): string | null {
    if (typeof window === 'undefined') return null;
    if (this.isSessionExpired()) {
      return null;
    }
    return sessionStorage.getItem('accessToken');
  }
}
