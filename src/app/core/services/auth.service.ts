import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { AuthResponse, JwtPayload, LoginRequest, RegisterRequest } from '../models/auth.model';
import { ConfigService } from './config.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly configService = inject(ConfigService);
  private get baseUrl() {
    return `${this.configService.apiUrl}/auth`;
  }
  private readonly tokenKey = 'bookstore_token';

  // signals
  private readonly _token = signal<string | null>(
    localStorage.getItem(this.tokenKey)
  );

  // derived signals
  readonly token = this._token.asReadonly();

  readonly isLoggedIn = computed(() => {
    const token = this._token();
    if (!token) return false;
    const payload = this.decodeToken(token);
    return payload ? payload.exp * 1000 > Date.now() : false;
  });

  readonly currentUser = computed(() => {
    const token = this._token();
    if (!token) return null;
    return this.decodeToken(token);
  });

  readonly username = computed(() => this.currentUser()?.name ?? null);

  login(request: LoginRequest) {
    return this.http.post<AuthResponse>(`${this.baseUrl}/login`, request).pipe(
      tap(response => {
        localStorage.setItem(this.tokenKey, response.token);
        this._token.set(response.token);
      })
    );
  }

  register(request: RegisterRequest) {
    return this.http.post(`${this.baseUrl}/register`, request);
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
    this._token.set(null);
    this.router.navigate(['/login']);
  }

  private decodeToken(token: string): JwtPayload | null {
    try {
      const payload = token.split('.')[1];
      return JSON.parse(atob(payload)) as JwtPayload;
    } catch {
      return null;
    }
  }
}