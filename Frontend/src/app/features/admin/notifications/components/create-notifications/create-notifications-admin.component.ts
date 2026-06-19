import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { iMemberResponse } from '@reflore/app/core/interfaces/member.interface';
import { iPaginatedResponse } from '@reflore/app/core/interfaces/pagination.interface';
import { eUserStatus } from '@reflore/app/shared/enums/user-status.enum';
import { LoadingService } from '@reflore/app/shared/services/loading.service';
import { LoggerService } from '@reflore/app/shared/services/logger.service';
import { MembersService } from '@reflore/app/shared/services/members.service';
import { NotificationsService } from '@reflore/app/shared/services/notifications.service';
import { SharedModule } from '@reflore/app/shared/shared.module';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { catchError, finalize, Observable, of, tap } from 'rxjs';

@Component({
  selector: 'app-create-notifications-admin',
  imports: [SharedModule],
  templateUrl: './create-notifications-admin.component.html',
  styleUrls: ['./create-notifications-admin.component.scss'],
  standalone: true
})
export class CreateNotificationsAdminComponent {
  #formBuilderService = inject(NonNullableFormBuilder);
  #logger = inject(LoggerService);
  #toastr = inject(ToastrService);
  #spinnerService = inject(NgxSpinnerService);

  #membersService = inject(MembersService);
  #notificationsService = inject(NotificationsService);

  protected loadingService = inject(LoadingService);
  protected members$: Observable<iPaginatedResponse<iMemberResponse[]>> = new Observable<iPaginatedResponse<iMemberResponse[]>>();

  protected notificationForm = this.#formBuilderService.group({
    title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    description: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(2000)]],
    usersId: [[]],
    isActive: [true],
    repeatInterval: [null]
  });

  constructor() {
    this._fetchData();
  }

  private _fetchData(): void {
    this.#spinnerService.show();
    this.members$ = this.#membersService.getMemberByStatus(eUserStatus.APPROVED).pipe(
      tap((response) => {
        this.#logger.info('CreatorNotificationsComponent: ', response);
      }),
      // map((members) => [{ id: '', company: 'Todos os destinatários' }, ...members]),
      catchError((error) => {
        this.#logger.error('CreatorNotificationsComponent: ', error);
        this.#toastr.error('Erro ao carregar dados', 'Erro!');
        return of({
          data: [],
          limit: 0,
          page: 0,
          total: 0
        });
      }),
      finalize(() => this.#spinnerService.hide())
    );
  }

  protected onSubmit(): void {
    if (this.notificationForm.invalid) return;

    this.loadingService.start();
    this.#notificationsService
      .createNotification(this.notificationForm.getRawValue())
      .pipe(
        tap((response) => {
          this.#logger.info('CreatorNotificationsComponent: ', response);
          this.#toastr.success('Notificação criado com sucesso!', 'Sucesso!');
          this.notificationForm.reset();
        }),
        catchError((error) => {
          this.#logger.error('CreatorNotificationsComponent: ', error);
          this.#toastr.error('Erro ao criar a notificação. Por favor, tente novamente!', 'Erro!');
          return [];
        }),
        finalize(() => this.loadingService.stop())
      )
      .subscribe();
  }
}
