// angular import
import { Component, inject, OnDestroy } from '@angular/core';

// bootstrap import
import { NgbDropdownConfig } from '@ng-bootstrap/ng-bootstrap';
import { iNotificationResponse } from '@reflore/app/core/interfaces/notification.interface';
import { iPaginatedResponse } from '@reflore/app/core/interfaces/pagination.interface';
import { AuthService } from '@reflore/app/core/services/auth.service';
import { ThemeService } from '@reflore/app/core/services/theme.service';
import { LoggerService } from '@reflore/app/shared/services/logger.service';
import { NotificationsService } from '@reflore/app/shared/services/notifications.service';
import { SharedModule } from '@reflore/app/shared/shared.module';
import { set } from 'lodash';
import { ToastrService } from 'ngx-toastr';
import { catchError, forkJoin, interval, Observable, of, startWith, Subscription, switchMap, tap } from 'rxjs';

// project import

@Component({
  selector: 'app-nav-right-member',
  imports: [SharedModule],
  templateUrl: './nav-right.component.html',
  styleUrls: ['./nav-right.component.scss'],
  providers: [NgbDropdownConfig]
})
export class NavRightComponent implements OnDestroy {
  #themeService = inject(ThemeService);
  #authService = inject(AuthService);
  #notificationsService = inject(NotificationsService);
  #logger = inject(LoggerService);
  #toastr = inject(ToastrService);

  protected userLogged = this.#authService.currentUser();
  protected userNotifications$: Observable<{ notifications: iPaginatedResponse<iNotificationResponse>; unreadCount: number }> = new Observable<{
    notifications: iPaginatedResponse<iNotificationResponse>;
    unreadCount: number;
  }>();
  protected countUnread = 0;
  private pollingInterval = 60000;
  private previousIds = new Set<string>();
  private pollingSub: Subscription;

  // constructor
  constructor() {
    const config = inject(NgbDropdownConfig);
    this._fetchData();

    config.placement = 'bottom-right';
  }

  private _fetchData(): void {
    this.userNotifications$ = interval(this.pollingInterval).pipe(
      startWith(0),
      switchMap(() =>
        forkJoin({
          notifications: this.#notificationsService.getAllNotificationsByUser(),
          unreadCount: this.#notificationsService.getCountUnreadNotificationsByUser()
        }).pipe(
          tap(({ notifications, unreadCount }) => {
            this.countUnread = unreadCount;

            const currentIds = new Set(notifications.data.map((n) => n.id));
            const newItems = notifications.data.filter((n) => !this.previousIds.has(n.id));

            if (newItems.length > 0) {
              for (const n of newItems) {
                if (!n.notificationUsers[0]?.isRead) {
                  this.#toastr.info(n.title, 'Nova notificação');
                }
              }
            }

            this.previousIds = currentIds;
          }),
          catchError((error) => {
            this.#logger.error('Erro ao buscar notificações: ', error);
            return of({ notifications: { data: [], page: 1, total: 0, limit: 5 }, unreadCount: 0 });
          })
        )
      )
    );
  }

  protected toggleTheme(): void {
    const currentTheme = this.#themeService.getTheme() === 'dark' ? 'light' : 'dark';
    this.#themeService.setTheme(currentTheme);
  }

  protected logout(): void {
    this.#authService.logout();
  }

  ngOnDestroy(): void {
    this.pollingSub?.unsubscribe();
  }
}
