import { Component, inject } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { iNotificationResponse } from '@reflore/app/core/interfaces/notification.interface';
import { iPaginatedResponse, iPaginationMeta } from '@reflore/app/core/interfaces/pagination.interface';
import { ConfirmModalComponent } from '@reflore/app/shared/components/confirm-modal/confirm-modal.component';
import { LoadingService } from '@reflore/app/shared/services/loading.service';
import { LoggerService } from '@reflore/app/shared/services/logger.service';
import { NotificationsService } from '@reflore/app/shared/services/notifications.service';
import { SharedModule } from '@reflore/app/shared/shared.module';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { catchError, finalize, forkJoin, map, Observable, of, tap, throwError } from 'rxjs';

@Component({
  selector: 'app-list-notifications-admin',
  imports: [SharedModule],
  templateUrl: './list-notifications-admin.component.html',
  styleUrls: ['./list-notifications-admin.component.scss'],
  standalone: true
})
export class ListNotificationsAdminComponent {
  #notificationsService = inject(NotificationsService);
  #logger = inject(LoggerService);
  #toastr = inject(ToastrService);
  #spinnerService = inject(NgxSpinnerService);
  #modalService = inject(NgbModal);

  protected loadingService = inject(LoadingService);

  protected notificationsSimple$: Observable<iPaginatedResponse<iNotificationResponse>> = new Observable<
    iPaginatedResponse<iNotificationResponse>
  >();
  protected notificationsRecurring$: Observable<iPaginatedResponse<iNotificationResponse>> = new Observable<
    iPaginatedResponse<iNotificationResponse>
  >();
  protected notifications$: Observable<{
    notificationsSimple: iPaginatedResponse<iNotificationResponse>;
    notificationsRecurring: iPaginatedResponse<iNotificationResponse>;
  }> = new Observable<{
    notificationsSimple: iPaginatedResponse<iNotificationResponse>;
    notificationsRecurring: iPaginatedResponse<iNotificationResponse>;
  }>();
  protected selectedNotification: iNotificationResponse = {} as iNotificationResponse;

  protected paginationNotificationsSimple: iPaginationMeta = {
    total: 0,
    page: 1,
    limit: 5
  };

  protected paginationNotificationsRecurring: iPaginationMeta = {
    total: 0,
    page: 1,
    limit: 5
  };

  constructor() {
    this._fetchData();
  }

  private _fetchData(): void {
    this._fetchNotificationsSimple();
    this._fetchNotificationsRecurring();
  }

  private _fetchNotificationsSimple(): void {
    this.#spinnerService.show();
    this.notificationsSimple$ = this.#notificationsService
      .getAllNotifications(this.paginationNotificationsSimple.page, this.paginationNotificationsSimple.limit, false)
      .pipe(
        tap((response) => {
          this.#logger.info('ListNotificationsAdminComponent: Notifications Simple', response);
          this.paginationNotificationsSimple.total = response.total;
          this.paginationNotificationsSimple.limit = response.limit;
        }),
        catchError((error) => {
          this.#logger.error('ListNotificationsAdminComponent: ', error);
          this.#toastr.error('Erro ao carregar dados', 'Erro!');
          return of({ data: [] as iNotificationResponse[], total: 0, limit: 0, page: 0 });
        }),
        finalize(() => this.#spinnerService.hide())
      );
  }

  private _fetchNotificationsRecurring(): void {
    this.#spinnerService.show();
    this.notificationsRecurring$ = this.#notificationsService
      .getAllNotifications(this.paginationNotificationsRecurring.page, this.paginationNotificationsRecurring.limit, true)
      .pipe(
        tap((response) => {
          this.#logger.info('ListNotificationsAdminComponent: Notifications Recurring', response);
          this.paginationNotificationsRecurring.total = response.total;
          this.paginationNotificationsRecurring.limit = response.limit;
        }),
        catchError((error) => {
          this.#logger.error('ListNotificationsAdminComponent: ', error);
          this.#toastr.error('Erro ao carregar dados', 'Erro!');
          return of({ data: [] as iNotificationResponse[], total: 0, limit: 0, page: 0 });
        }),
        finalize(() => this.#spinnerService.hide())
      );
  }

  protected onActiveChange(event: Event, notification: iNotificationResponse): void {
    const input = event.target as HTMLInputElement;
    const isActive = input.checked;
    this.loadingService.start();
    this.#notificationsService
      .updateStatusNotification(notification.id, isActive)
      .pipe(
        tap((response) => {
          this.#logger.info('ListNotificationsAdminComponent: ', response);
          this.#toastr.success('Notificação' + (isActive ? ' ativada' : ' desativada') + ' com sucesso!', 'Sucesso!');
          notification.isActive = isActive;
        }),
        catchError((error) => {
          this.#logger.error('ListNotificationsAdminComponent: ', error);
          this.#toastr.error('Erro ao carregar dados', 'Erro!');
          return throwError(() => error);
        }),
        finalize(() => this.loadingService.stop())
      )
      .subscribe();
  }

  onPageChangeSimple(page: number): void {
    this.paginationNotificationsSimple.page = page;
    this._fetchNotificationsSimple();
  }

  onLimitChangeSimple(limit: number): void {
    this.paginationNotificationsSimple.limit = limit;
    this.paginationNotificationsSimple.page = 1;
    this._fetchNotificationsSimple();
  }

  onPageChangeRecurring(page: number): void {
    this.paginationNotificationsRecurring.page = page;
    this._fetchNotificationsRecurring();
  }

  onLimitChangeRecurring(limit: number): void {
    this.paginationNotificationsRecurring.limit = limit;
    this.paginationNotificationsRecurring.page = 1;
    this._fetchNotificationsRecurring();
  }

  openModal(content: unknown, item: iNotificationResponse): void {
    this.selectedNotification = item;
    this.#modalService.open(content, {
      size: 'lg',
      centered: true,
      scrollable: true
    });
  }

  // Exibir o conteúdo da notificação com quebras de linha
  getDescriptionWithBreaks(): string {
    return this.selectedNotification?.description?.replace(/\n/g, '<br>') || '';
  }

  async confirmModalDelete(notification: iNotificationResponse): Promise<void> {
    const modalRef = this.#modalService.open(ConfirmModalComponent, { centered: true });
    modalRef.componentInstance.title = 'Confirmar exclusão';
    modalRef.componentInstance.message = 'Tem certeza que deseja excluir esta notificação?';

    modalRef.result
      .then((confirmed) => {
        if (confirmed) {
          this._confirmDelete(notification);
        }
      })
      .catch(() => {
        this.#logger.info('Modal: ', 'Usuário cancelou');
      });
  }

  private _confirmDelete(notification: iNotificationResponse): void {
    this.#notificationsService
      .deleteNotification(notification.id)
      .pipe(
        tap((response) => {
          this.#logger.info('ListNotificationsAdminComponent: ', response);
          this.#toastr.success('Notificação excluida com sucesso!', 'Sucesso!');
          this._fetchData();
        }),
        catchError((error) => {
          this.#logger.error('ListNotificationsAdminComponent: ', error);
          this.#toastr.error('Erro ao carregar dados', 'Erro!');
          return throwError(() => error);
        }),
        finalize(() => this.loadingService.stop())
      )
      .subscribe();
  }
}
