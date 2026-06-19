import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { AuthService } from '@reflore/app/core/services/auth.service';
import { LoadingService } from '@reflore/app/shared/services/loading.service';
import { LoggerService } from '@reflore/app/shared/services/logger.service';
import { SharedModule } from '@reflore/app/shared/shared.module';
import { ToastrService } from 'ngx-toastr';
import { catchError, finalize, tap } from 'rxjs';

@Component({
  selector: 'app-auth-signin',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './auth-signin.component.html',
  styleUrls: ['./auth-signin.component.scss']
})
export default class AuthSigninComponent {
  #toastr = inject(ToastrService);
  #logger = inject(LoggerService);
  #authService = inject(AuthService);
  protected loadingService = inject(LoadingService);

  #formBuilderService = inject(NonNullableFormBuilder);

  protected formLogin = this.#formBuilderService.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    rememberme: [false]
  });

  protected login(): void {
    if (this.formLogin.valid) {
      this.loadingService.start();
      this.#authService
        .login(this.formLogin.getRawValue())
        .pipe(
          tap((response) => {
            const result_login = this.#authService.loadUserMember(
              response.token,
              response.refreshToken,
              this.formLogin.get('rememberme')?.value
            );

            if (!result_login) {
              this.#logger.error('LoginMemberComponent: ', 'Erro ao realizar login');
              this.#toastr.error('Erro ao realizar login', 'Erro!');
              return;
            }

            this.#logger.info('LoginMemberComponent: ', response);
            this.#toastr.success('Login realizado com sucesso', 'Sucesso!');
          }),
          catchError((error) => {
            this.#logger.error('LoginMemberComponent: ', error);
            if (error?.error?.message == 'Usuário aguardando aprovação') {
              this.#toastr.warning('Aguardando aprovação. Por favor, aguarde o suporte analisar e aprovar o seu cadastro.', 'Atenção!');
            } else if (error?.error?.message == 'Usuário foi desaprovado') {
              this.#toastr.error('Usuário foi desaprovado. Por favor, entre em contato com o suporte.', 'Atenção!');
            } else this.#toastr.error('Erro ao realizar login', 'Erro!');
            return [];
          }),
          finalize(() => {
            this.loadingService.stop();
          })
        )
        .subscribe();
    }
  }
}
