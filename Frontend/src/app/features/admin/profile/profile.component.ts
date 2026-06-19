import { Component, inject, signal } from '@angular/core';
import { iUserLogged } from '@reflore/app/core/interfaces/user.interface';
import { AuthService } from '@reflore/app/core/services/auth.service';
import { LoggerService } from '@reflore/app/shared/services/logger.service';
import { SharedModule } from '@reflore/app/shared/shared.module';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { catchError, EMPTY, finalize, tap } from 'rxjs';
import { ChangePasswordComponent } from './components/change-password/change-password.component';
import { ProfileInformationComponent } from './components/profile-information/profile-information.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { UserService } from '@reflore/app/shared/services/user.service';

@Component({
  selector: 'app-profile',
  imports: [SharedModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
  standalone: true
})
export class ProfileComponent {
  #authService = inject(AuthService);
  #userService = inject(UserService);
  #spinnerService = inject(NgxSpinnerService);
  #logger = inject(LoggerService);
  #toastr = inject(ToastrService);

  protected userLogged: iUserLogged;

  activeTab = signal(1);

  constructor() {
    this._fetchData();
    this.#userService
      .getUserLogged()
      .pipe(takeUntilDestroyed())
      .subscribe((user) => {
        this.userLogged.name = user.name;
        this.userLogged.email = user.email;
        this.userLogged.phone = user.phone;
      });
  }

  private _fetchData(): void {
    this.#spinnerService.show('spinnerFullScreen');
    this.#authService
      .getUserLogged()
      .pipe(
        tap((response) => {
          this.userLogged = response;
          this.#userService.setUserLogged(response);
          this.#logger.info('ProfileComponent: Get User Logged', response);
        }),
        catchError((error) => {
          this.#logger.error('ProfileComponent: Get User Logged', error);
          this.#toastr.error('Erro ao carregar perfil', 'Erro!');
          return EMPTY;
        }),
        finalize(() => this.#spinnerService.hide('spinnerFullScreen'))
      )
      .subscribe();
  }

  // Com base na aba ativa, selecionamos o componente a ser exibido
  get outletComponent() {
    return this.activeTab() === 1 ? ProfileInformationComponent : ChangePasswordComponent;
  }
}
