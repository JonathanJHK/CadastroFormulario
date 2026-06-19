import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { JwtHelperService } from '@auth0/angular-jwt';
import { eUserRole } from '@reflore/app/shared/enums/user-role.enum';
import { LoggerService } from '@reflore/app/shared/services/logger.service';
import { environment } from '@reflore/environments/environment';
import { catchError, defer, finalize, Observable, shareReplay, throwError } from 'rxjs';
import { iAuthCredentials, iAuthResponse, iRefreshTokenResponse } from '../interfaces/auth-credentials.interface';
import { iUser, iUserLogged } from '../interfaces/user.interface';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  currentUser = signal<iUser | null>(null);
  isLoggedIn = signal<boolean>(false);

  #http = inject(HttpClient);
  #localStorage = inject(LocalStorageService);
  #jwtHelper = new JwtHelperService();
  #logger = inject(LoggerService);
  #router = inject(Router);

  private refreshToken$: Observable<iRefreshTokenResponse> | null = null;

  // Simulação de login (em um caso real, faria uma requisição à API)
  login(authCredentials: iAuthCredentials): Observable<iAuthResponse> {
    return this.#http.post<iAuthResponse>(`${environment.base_url}/auth/login`, authCredentials);
  }

  getUserLogged(): Observable<iUserLogged> {
    return this.#http.get<iUserLogged>(`${environment.base_url}/users/me`);
  }

  loadUserMember(jwtToken: string, refreshToken: string, rememberMe = false): boolean {
    if (!jwtToken) {
      this.#logger.error('AuthService: ', 'JWT token not found');
      return false;
    }

    const decodedToken = this.#jwtHelper.decodeToken(jwtToken); // Decodifica o token

    if (!decodedToken || decodedToken.role !== eUserRole.MEMBER) {
      this.#logger.error('AuthService: ', this.#jwtHelper.decodeToken(jwtToken));
      return false;
    }

    this.#logger.info('AuthService: ', decodedToken);
    this.#localStorage.addAuthToken(jwtToken, rememberMe); // Armazena no localStorage
    this.#localStorage.addRefreshToken(refreshToken, rememberMe);
    this.currentUser.set(decodedToken);
    this.isLoggedIn.set(true);

    this.#router.navigate(['/member/dashboard']);

    return true;
  }

  loadUserAdmin(jwtToken: string, refreshToken: string, rememberMe = false): boolean {
    if (!jwtToken) {
      this.#logger.error('AuthService: ', 'JWT token not found');
      return false;
    }

    const decodedToken = this.#jwtHelper.decodeToken(jwtToken); // Decodifica o token

    if (!decodedToken || decodedToken.role !== eUserRole.ADMIN) {
      this.#logger.error('AuthService: ', 'Invalid JWT token');
      return false;
    }

    this.#logger.info('AuthService: ', decodedToken);
    this.#localStorage.addAuthToken(jwtToken, rememberMe); // Armazena no localStorage
    this.#localStorage.addRefreshToken(refreshToken, rememberMe);
    this.currentUser.set(decodedToken);
    this.isLoggedIn.set(true);

    this.#router.navigate(['admin/dashboard']);

    return true;
  }

  loadCurrentUser(): void {
    const jwtToken = this.#localStorage.getAuthToken();
    if (jwtToken) {
      const decodedToken = this.#jwtHelper.decodeToken(jwtToken);
      this.currentUser.set(decodedToken);
      this.isLoggedIn.set(true);
      this.#logger.info('AuthService: ', decodedToken);
    }
  }

  refreshToken(): Observable<iRefreshTokenResponse> {
    if (!this.refreshToken$) {
      const token = this.#localStorage.getRefreshToken();
      if (!token) {
        return throwError(() => new Error('No refresh token found'));
      }

      this.refreshToken$ = defer(() =>
        this.#http.post<iRefreshTokenResponse>(`${environment.base_url}/auth/refresh-token`, { refreshToken: token })
      ).pipe(
        shareReplay(1), // Reaproveita a resposta entre os inscritos
        finalize(() => {
          this.refreshToken$ = null; // Limpa para futuras chamadas
        }),
        catchError((err) => {
          this.logout(); // Limpa tudo em caso de erro
          return throwError(() => err);
        })
      );
    }

    return this.refreshToken$;
  }

  logout(): void {
    this.#localStorage.clearStorage();
    this.currentUser.set(null);
    this.isLoggedIn.set(false);
    this.#router.navigate(['/auth']);
  }

  getUserRole(): string | null {
    return this.currentUser().role;
  }
}
