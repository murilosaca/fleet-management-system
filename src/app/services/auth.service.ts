import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { LoginRequest, LoginResponse, Role, User } from '../models'; // Importe os modelos

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'jwt_token';
  private readonly USER_PROFILE_KEY = 'user_profile'; // Armazena o perfil e outras infos do user
  private _currentUser = new BehaviorSubject<User | null>(null);
  public currentUser$ = this._currentUser.asObservable();

  private API_URL = 'http://localhost:8080/api/auth'; // Substitua pela URL da sua API de autenticação

  constructor(private http: HttpClient, private router: Router) {
    // Ao iniciar o serviço, tenta carregar o usuário do localStorage
    this.loadUserFromLocalStorage();
  }

  private loadUserFromLocalStorage(): void {
    const userProfileString = localStorage.getItem(this.USER_PROFILE_KEY);
    if (userProfileString) {
      try {
        const user: User = JSON.parse(userProfileString);
        this._currentUser.next(user);
      } catch (e) {
        console.error("Erro ao parsear userProfile do localStorage", e);
        this.logout(); // Limpa dados corrompidos
      }
    }
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.API_URL}/login`, credentials).pipe(
      tap(response => {
        if (response.token) {
          localStorage.setItem(this.TOKEN_KEY, response.token);
          const user: User = {
            id: response.id,
            email: credentials.email,
            nomeCompleto: response.nomeCompleto,
            perfil: response.perfil
          };
          localStorage.setItem(this.USER_PROFILE_KEY, JSON.stringify(user));
          this._currentUser.next(user);
          this.redirectBasedOnRole(response.perfil);
        }
      }),
      catchError(error => {
        console.error('Erro no login:', error);
        // Você pode emitir um erro ou uma mensagem para o componente de login
        return new Observable<LoginResponse>(observer => {
          observer.error(error);
        });
      })
    );
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_PROFILE_KEY);
    this._currentUser.next(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getCurrentUser(): User | null {
    return this._currentUser.getValue();
  }

  hasRole(requiredRoles: Role[]): boolean {
    const user = this.getCurrentUser();
    if (!user) {
      return false;
    }
    return requiredRoles.includes(user.perfil);
  }

  private redirectBasedOnRole(role: Role): void {
    if (role === Role.Administrador) {
      this.router.navigate(['/admin/dashboard']);
    } else if (role === Role.Motorista) {
      this.router.navigate(['/motorista/dashboard']);
    } else {
      this.router.navigate(['/login']); // Fallback
    }
  }
}