import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { API_ENDPOINTS } from '../constants/api-endpoints.constants';
import { STORAGE_KEYS } from '../constants/storage-keys.constants';
import { ApiResponse, LoggedInUser, LoginRequest } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  constructor(private readonly http: HttpClient) {}

  login(payload: LoginRequest): Observable<ApiResponse<LoggedInUser>> {
    return this.http
      .post<ApiResponse<LoggedInUser>>(`${environment.apiBaseUrl}${API_ENDPOINTS.auth.login}`, payload)
      .pipe(tap((response) => this.persistUser(response.data)));
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.user);
  }

  isAuthenticated(): boolean {
    return Boolean(this.getToken());
  }

  getToken(): string | null {
    return localStorage.getItem(STORAGE_KEYS.token);
  }

  getUser(): LoggedInUser | null {
    const user = localStorage.getItem(STORAGE_KEYS.user);
    return user ? (JSON.parse(user) as LoggedInUser) : null;
  }

  private persistUser(user: LoggedInUser): void {
    localStorage.setItem(STORAGE_KEYS.token, user.token);
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  }
}
