import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, importProvidersFrom, inject, provideAppInitializer, provideZoneChangeDetection } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule, provideAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { provideEnvironmentNgxMask } from 'ngx-mask';
import { provideToastr } from 'ngx-toastr';
import { appRoutes } from './app.routes';
import { authTokenInterceptor } from './core/interceptors/auth-token.interceptor';
import { responseInterceptor } from './core/interceptors/response.interceptor';
import { AuthService } from './core/services/auth.service';
import { ThemeService } from './core/services/theme.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(appRoutes),
    provideAnimations(),
    provideHttpClient(withInterceptors([authTokenInterceptor, responseInterceptor]), withFetch()),
    importProvidersFrom(BrowserModule, BrowserAnimationsModule),
    provideAppInitializer(() => inject(ThemeService).loadTheme()),
    provideAppInitializer(() => inject(AuthService).loadCurrentUser()),
    provideEnvironmentNgxMask(),
    provideToastr({
      timeOut: 2000,
      preventDuplicates: true,
      progressBar: true,
      closeButton: true
    })
  ]
};
