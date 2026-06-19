import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { LoggerService } from '../../shared/services/logger.service';
import { LocalStorageService } from '../services/local-storage.service';
import { AuthService } from '../services/auth.service';
import { catchError, switchMap, tap, throwError } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

export const authTokenInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const localStorageService = inject(LocalStorageService);
  const toastr = inject(ToastrService);
  const logger = inject(LoggerService);

  const authToken = localStorageService.getAuthToken();
  const languageId = localStorageService.getLanguageID();

  // Se não há token, não altera a requisição
  if (!authToken) {
    logger.info('[Interceptor] Request without token\n', req);
    return next(req);
  }

  // Função para clonar e adicionar headers
  const addAuthHeaders = (token: string) =>
    req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
        Language: `${languageId}`
      }
    });

  const authorizedReq = addAuthHeaders(authToken);
  logger.info('[Interceptor] Request with token\n', authorizedReq);

  return next(authorizedReq).pipe(
    catchError((error) => {
      if (error.status !== 401 || req.url.endsWith('/auth/refresh-token')) {
        return throwError(() => error);
      }

      logger.warn('[Interceptor] Token expired, trying to refresh token');

      return authService.refreshToken().pipe(
        tap((response) => {
          localStorageService.addAuthToken(response.token);
          logger.info('[Interceptor] Token refreshed\n', response);
        }),
        switchMap((response) => {
          const retryReq = addAuthHeaders(response.token);
          logger.info('[Interceptor] Retry request with new token\n', retryReq);
          return next(retryReq);
        }),
        catchError((refreshError) => {
          logger.error('[Interceptor] Error refreshing token\n', refreshError);
          toastr.warning('Sessão expirada! Por favor, faça login novamente', 'Erro!');
          authService.logout();
          return throwError(() => refreshError);
        })
      );
    })
  );
};
