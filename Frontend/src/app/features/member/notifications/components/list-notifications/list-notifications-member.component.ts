import { AfterViewInit, Component, DestroyRef, inject, TemplateRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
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
import { catchError, finalize, Observable, of, tap, throwError } from 'rxjs';

@Component({
  selector: 'app-list-notifications-member',
  imports: [SharedModule],
  templateUrl: './list-notifications-member.component.html',
  styleUrls: ['./list-notifications-member.component.scss'],
  standalone: true
})
export class ListNotificationsMemberComponent implements AfterViewInit {
  @ViewChild('content') contentTemplate!: TemplateRef<unknown>;

  #notificationsService = inject(NotificationsService);
  #logger = inject(LoggerService);
  #toastr = inject(ToastrService);
  #spinnerService = inject(NgxSpinnerService);
  #modalService = inject(NgbModal);
  #router = inject(Router);
  #route = inject(ActivatedRoute);
  #destroyRef = inject(DestroyRef);

  protected loadingService = inject(LoadingService);

  protected selectedNotification: iNotificationResponse = {} as iNotificationResponse;
  protected notifications$: Observable<iPaginatedResponse<iNotificationResponse>> = new Observable<
    iPaginatedResponse<iNotificationResponse>
  >();

  protected pagination: iPaginationMeta = {
    total: 0,
    page: 1,
    limit: 5
  };

  ngAfterViewInit(): void {
    this._openNotificationByParam();
  }

  constructor() {
    this._fetchData();
  }

  private _openNotificationByParam(): void {
    this.#route.queryParamMap.pipe(takeUntilDestroyed(this.#destroyRef)).subscribe({
      next: (params) => {
        const notificationId = params.get('id');
        if (notificationId) {
          this.#notificationsService
            .getNotificationById(notificationId)
            .pipe(takeUntilDestroyed(this.#destroyRef))
            .subscribe((notification) => {
              this.openModal(this.contentTemplate, notification);
              // Limpar o parâmetro da URL
              this.#router.navigate([], {
                relativeTo: this.#route,
                queryParams: { id: null },
                queryParamsHandling: 'merge'
              });
            });
        }
      }
    });
  }

  private _fetchData(): void {
    this.#spinnerService.show();
    this.notifications$ = this.#notificationsService.getAllNotificationsByUser(this.pagination.page, this.pagination.limit).pipe(
      tap((response) => {
        this.#logger.info('ListNotificationsMemberComponent: Notifications', response);
        this.pagination.total = response.total;
        this.pagination.limit = response.limit;
      }),
      catchError((error) => {
        this.#logger.error('ListNotificationsMemberComponent: ', error);
        this.#toastr.error('Erro ao carregar dados', 'Erro!');
        return of();
      }),
      finalize(() => this.#spinnerService.hide())
    );
  }

  private _readNotification(notification: iNotificationResponse): void {
    this.#notificationsService
      .readNotification(notification.id)
      .pipe(
        takeUntilDestroyed(this.#destroyRef),
        tap((response) => {
          this.#logger.info('ListNotificationsMemberComponent: ', response);
        }),
        catchError((error) => {
          this.#logger.error('ListNotificationsMemberComponent: ', error);
          this.#toastr.error('Erro ao carregar dados', 'Erro!');
          return throwError(() => error);
        })
      )
      .subscribe();
  }

  onPageChange(page: number): void {
    this.pagination.page = page;
    this._fetchData();
  }

  onLimitChange(limit: number): void {
    this.pagination.limit = limit;
    this.pagination.page = 1;
    this._fetchData();
  }

  openModal(content: unknown, item: iNotificationResponse): void {
    this.selectedNotification = item;
    this.#modalService.open(content, {
      size: 'lg',
      centered: true,
      scrollable: true
    });
    if (item.notificationUsers?.length && !item.notificationUsers[0].isRead) {
      this._readNotification(item);
    }
  }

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
          this.#logger.info('ListNotificationsMemberComponent: ', response);
          this.#toastr.success('Notificação excluida com sucesso!', 'Sucesso!');
          this._fetchData();
        }),
        catchError((error) => {
          this.#logger.error('ListNotificationsMemberComponent: ', error);
          this.#toastr.error('Erro ao carregar dados', 'Erro!');
          return throwError(() => error);
        }),
        finalize(() => this.loadingService.stop())
      )
      .subscribe();
  }
}
