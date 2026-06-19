import { Component, DestroyRef, inject } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { iUserLogged } from '@reflore/app/core/interfaces/user.interface';
import { AuthService } from '@reflore/app/core/services/auth.service';
import { LoadingService } from '@reflore/app/shared/services/loading.service';
import { LoggerService } from '@reflore/app/shared/services/logger.service';
import { UserService } from '@reflore/app/shared/services/user.service';
import { SharedModule } from '@reflore/app/shared/shared.module';
import { fullNameValidator } from '@reflore/app/shared/validators/full-name.validation';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { catchError, finalize, of, tap } from 'rxjs';

@Component({
  selector: 'app-profile-information-member',
  imports: [SharedModule],
  styleUrls: ['./profile-information.component.scss'],
  templateUrl: './profile-information.component.html',
  standalone: true
})
export class ProfileInformationComponent {
  #userService = inject(UserService);
  #authService = inject(AuthService);

  #spinnerService = inject(NgxSpinnerService);
  #formBuilderService = inject(NonNullableFormBuilder);
  #logger = inject(LoggerService);
  #toastr = inject(ToastrService);

  protected loadingService = inject(LoadingService);
  protected userLogged: iUserLogged = {} as iUserLogged;

  formProfileUpdate = this.#formBuilderService.group({
    id: ['', [Validators.required]],
    name: ['', [Validators.required, fullNameValidator()]],
    phone: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]]
  });

  constructor() {
    this._fetchData();
  }

  private _fetchData(): void {
    this.#spinnerService.show('spinnerFullScreen');
    this.#authService
      .getUserLogged()
      .pipe(
        tap((response) => {
          this._setFormValues(response);
          this.#logger.info('ProfileInformationComponent: Get User Logged', response);
        }),
        catchError((error) => {
          this.#logger.error('ProfileInformationComponent: Get User Logged', error);
          this.#toastr.error('Erro ao carregar perfil', 'Erro!');
          return of({} as iUserLogged);
        }),
        finalize(() => this.#spinnerService.hide('spinnerFullScreen'))
      )
      .subscribe();
  }

  private _setFormValues(user: iUserLogged): void {
    this.formProfileUpdate.setValue({
      id: user?.id || '',
      name: user.name,
      phone: user.phone,
      email: user.email
    });
  }

  protected onSubmit(): void {
    if (this.formProfileUpdate.valid) {
      const { id, ...data } = this.formProfileUpdate.getRawValue();

      this.loadingService.start();
      this.#userService
        .updateUser(id, data)
        .pipe(
          tap((response) => {
            this.#logger.info('ProfileInformationComponent: Update Profile', response);
            this.#toastr.success('Perfil atualizado com sucesso', 'Sucesso!');
            this.#userService.setUserLogged(response);
          }),
          catchError((error) => {
            this.#logger.error('ProfileInformationComponent: ', error);
            this.#toastr.error('Erro ao atualizar perfil', 'Erro!');
            return of({} as iUserLogged);
          }),
          finalize(() => this.loadingService.stop())
        )
        .subscribe();
    }
  }
}
