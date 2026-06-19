import { Component, inject } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, Validators } from '@angular/forms';
import { eUserRole } from '@reflore/app/shared/enums/user-role.enum';
import { eUserStatus } from '@reflore/app/shared/enums/user-status.enum';
import { LoadingService } from '@reflore/app/shared/services/loading.service';
import { LoggerService } from '@reflore/app/shared/services/logger.service';
import { MembersService } from '@reflore/app/shared/services/members.service';
import { SharedModule } from '@reflore/app/shared/shared.module';
import { fullNameValidator } from '@reflore/app/shared/validators/full-name.validation';
import PasswordMatchValidation from '@reflore/app/shared/validators/password-match.validation';
import { passwordValidator } from '@reflore/app/shared/validators/password.validator';
import { usernameValidator } from '@reflore/app/shared/validators/username.validation';
import { ToastrService } from 'ngx-toastr';
import { catchError, finalize, tap } from 'rxjs';

@Component({
  selector: 'app-register-members',
  imports: [SharedModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
  standalone: true
})
export class RegisterComponent {
  #membersService = inject(MembersService);
  #formBuilderService = inject(NonNullableFormBuilder);
  #logger = inject(LoggerService);
  #toastr = inject(ToastrService);
  protected loadingService = inject(LoadingService);

  formMemberRegister = this.#formBuilderService.group(
    {
      name: ['', [Validators.required, fullNameValidator()]],
      username: ['', {
        validators: [Validators.required, Validators.minLength(3), Validators.maxLength(20)],
        asyncValidators: [usernameValidator()],
        updateOn: 'blur'
      }],
      company: ['', [Validators.required]],
      phone: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      role: [eUserRole.MEMBER, [Validators.required]],
      status: [eUserStatus.APPROVED, [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(8), passwordValidator]],
      confirmPassword: ['', [Validators.required, Validators.minLength(8)]]
    },
    { validators: PasswordMatchValidation.match('password', 'confirmPassword') }
  );

  get form(): { [key: string]: AbstractControl } {
    return this.formMemberRegister!.controls;
  }

  onSubmit() {
    if (this.formMemberRegister.valid) {
      this.loadingService.start();

      this.#membersService
        .createUser(this.formMemberRegister.getRawValue())
        .pipe(
          tap((response) => {
            this.#logger.info('RegisterComponent: ', response);
            this.#toastr.success('Membro cadastrado com sucesso!', 'Sucesso!');
            this.formMemberRegister.reset();
          }),
          catchError((error) => {
            this.#logger.error('RegisterComponent: ', error);
            if (error?.error?.message == 'Já existe um usuário com essa empresa') this.#toastr.error(error?.error?.message, 'Erro!');
            else this.#toastr.error('Erro ao cadastrar membro. Verifique se o nome de usuário ja existe', 'Erro!');
            return [];
          }),
          finalize(() => this.loadingService.stop())
        )
        .subscribe();
    }
  }
}
