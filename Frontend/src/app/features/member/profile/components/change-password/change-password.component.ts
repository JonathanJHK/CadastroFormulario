import { Component, inject } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, Validators } from '@angular/forms';
import { LoadingService } from '@reflore/app/shared/services/loading.service';
import { LoggerService } from '@reflore/app/shared/services/logger.service';
import { UserService } from '@reflore/app/shared/services/user.service';
import { SharedModule } from '@reflore/app/shared/shared.module';
import PasswordMatchValidation from '@reflore/app/shared/validators/password-match.validation';
import { passwordValidator } from '@reflore/app/shared/validators/password.validator';
import { ToastrService } from 'ngx-toastr';
import { catchError, EMPTY, finalize, tap } from 'rxjs';

@Component({
  selector: 'app-change-password-member',
  imports: [SharedModule],
  styleUrls: ['./change-password.component.scss'],
  templateUrl: './change-password.component.html',
  standalone: true
})
export class ChangePasswordComponent {
  #userService = inject(UserService);
  #formBuilderService = inject(NonNullableFormBuilder);
  #logger = inject(LoggerService);
  #toastr = inject(ToastrService);

  protected loadingService = inject(LoadingService);

  formChangePassword = this.#formBuilderService.group(
    {
      currentPassword: ['', [Validators.required, Validators.minLength(8)]],
      newPassword: ['', [Validators.required, Validators.minLength(8), passwordValidator]],
      confirmPassword: ['', [Validators.required, Validators.minLength(8)]]
    },
    { validators: PasswordMatchValidation.match('newPassword', 'confirmPassword') }
  );

  get form(): { [key: string]: AbstractControl } {
    return this.formChangePassword!.controls;
  }

  protected onSubmit(): void {
    if (this.formChangePassword.valid) {
      this.loadingService.start();
      this.#userService
        .changePassword(this.formChangePassword.getRawValue())
        .pipe(
          tap(() => {
            this.#logger.info('ChangePasswordComponent: Password changed successfully');
            this.#toastr.success('Senha alterada com sucesso.', 'Sucesso!');
            this.formChangePassword.reset();
          }),
          catchError((error) => {
            this.#logger.error('ChangePasswordComponent: ', error);
            if (error?.error?.message == 'Senha atual incorreta') this.#toastr.error('Senha atual incorreta!', 'Erro!');
            else this.#toastr.error('Erro ao alterar senha', 'Erro!');
            return EMPTY;
          }),
          finalize(() => this.loadingService.stop())
        )
        .subscribe();
    }
  }
}
