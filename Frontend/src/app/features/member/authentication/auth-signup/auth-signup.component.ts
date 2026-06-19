import { Component, inject, TemplateRef, ViewChild } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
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
  selector: 'app-auth-signup',
  standalone: true,
  imports: [RouterModule, SharedModule],
  templateUrl: './auth-signup.component.html',
  styleUrls: ['./auth-signup.component.scss']
})
export default class AuthSignupComponent {
  @ViewChild('content') contentTemplate!: TemplateRef<unknown>;

  #membersService = inject(MembersService);
  #formBuilderService = inject(NonNullableFormBuilder);
  #modalService = inject(NgbModal);
  #logger = inject(LoggerService);
  #toastr = inject(ToastrService);
  #router = inject(Router);

  protected loadingService = inject(LoadingService);

  formMemberRegister = this.#formBuilderService.group(
    {
      name: ['', [Validators.required, fullNameValidator()]],
      username: [
        '',
        {
          validators: [Validators.required, Validators.minLength(3), Validators.maxLength(20)],
          asyncValidators: [usernameValidator()],
          updateOn: 'blur'
        }
      ],
      company: ['', [Validators.required]],
      phone: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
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
        .register(this.formMemberRegister.getRawValue())
        .pipe(
          tap((response) => {
            this.#logger.info('AuthSignupComponent: ', response);
            this.#toastr.success('Cadastro realizado com sucesso! Aguardando aprovação do suporte.', 'Sucesso!');
            this.formMemberRegister.reset();
            this.openModal(this.contentTemplate);
            this.#router.navigate(['/auth/signin']);
          }),
          catchError((error) => {
            this.#logger.error('AuthSignupComponent: ', error);
            if (error?.error?.message == 'Já existe um usuário com essa empresa') this.#toastr.error(error?.error?.message, 'Erro!');
            else this.#toastr.error('Erro ao cadastrar. Verifique se o nome de usuário ja existe', 'Erro!');
            return [];
          }),
          finalize(() => this.loadingService.stop())
        )
        .subscribe();
    }
  }

  openModal(content: unknown): void {
    this.#modalService.open(content, {
      size: 'md',
      centered: true,
      scrollable: true
    });
  }
}
