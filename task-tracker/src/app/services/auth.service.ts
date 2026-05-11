import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { AuthResponse, User } from '../models/user.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = `${environment.apiBaseUrl}/auth`;
  private readonly tokenKey = 'task_tracker_token';
  private readonly userKey = 'task_tracker_user';

  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly userSubject = new BehaviorSubject<User | null>(this.getStoredUser());
  user$ = this.userSubject.asObservable();

  constructor(private http: HttpClient) {
    console.debug('[AuthService] initialized. browser=', this.isBrowser);
    console.debug('[AuthService] initial token exists=', !!this.getToken());
    console.debug('[AuthService] initial user=', this.userSubject.value);
  }

  register(payload: { name: string; email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<{ data: AuthResponse }>(`${this.api}/register`, payload).pipe(
      map((res) => res.data),
      tap((auth) => this.storeAuth(auth)),
      tap((auth) => this.userSubject.next(auth.user)),
    );
  }

  login(payload: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<{ data: AuthResponse }>(`${this.api}/login`, payload).pipe(
      map((res) => res.data),
      tap((auth) => this.storeAuth(auth)),
      tap((auth) => this.userSubject.next(auth.user)),
    );
  }

  logout() {
    if (this.isBrowser) {
      localStorage.removeItem(this.tokenKey);
      localStorage.removeItem(this.userKey);
    }
    this.userSubject.next(null);
  }

  getToken(): string | null {
    if (!this.isBrowser) return null;
    return localStorage.getItem(this.tokenKey);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getCurrentUser(): User | null {
    return this.userSubject.value;
  }

  private storeAuth(auth: AuthResponse) {
    if (!this.isBrowser) return;
    localStorage.setItem(this.tokenKey, auth.accessToken);
    localStorage.setItem(this.userKey, JSON.stringify(auth.user));
  }

  private getStoredUser(): User | null {
    if (!this.isBrowser) return null;
    const raw = localStorage.getItem(this.userKey);
    return raw ? (JSON.parse(raw) as User) : null;
  }
}
