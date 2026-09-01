import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, of, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, Role, User } from '../models/models';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;

  currentUser = signal<User | null>(this.getStoredUser());
  accessToken = signal<string | null>(localStorage.getItem('accessToken'));

  isAuthenticated = computed(() => !!this.currentUser() && !!this.accessToken());
  role = computed(() => this.currentUser()?.role || null);

  isAdminPrincipal = computed(() => this.role() === 'ADMIN_PRINCIPAL');
  isAdmin = computed(() => this.role() === 'ADMIN' || this.role() === 'ADMIN_PRINCIPAL');
  isGestor = computed(() => this.role() === 'GESTOR');
  canEdit = computed(() => this.role() === 'ADMIN_PRINCIPAL' || this.role() === 'ADMIN' || this.role() === 'GESTOR');
  isReadOnly = computed(() => this.role() === 'CONSULTA');

  constructor(
    private http: HttpClient,
    private router: Router,
  ) {}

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
    const storedRefresh = localStorage.getItem('refreshToken');
    return this.http.post<AuthResponse>(`${this.apiUrl}/refresh`, { refreshToken: storedRefresh }).pipe(
      tap((res) => {
        this.setSession(res);
      }),
      catchError((err) => {
        this.logout();
        return throwError(() => err);
      }),
    );
  }

  logout() {
    const storedRefresh = localStorage.getItem('refreshToken');
    this.http.post(`${this.apiUrl}/logout`, { refreshToken: storedRefresh }).subscribe({
      error: () => {},
      complete: () => {},
    });

    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    this.currentUser.set(null);
    this.accessToken.set(null);
    this.router.navigate(['/auth/login']);
  }

  private setSession(authRes: AuthResponse) {
    localStorage.setItem('accessToken', authRes.accessToken);
    if (authRes.refreshToken) {
      localStorage.setItem('refreshToken', authRes.refreshToken);
    }
    localStorage.setItem('user', JSON.stringify(authRes.user));
    this.accessToken.set(authRes.accessToken);
    this.currentUser.set(authRes.user);
  }

  private getStoredUser(): User | null {
    const raw = localStorage.getItem('user');
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
}
