import { Component, inject } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { iFilter } from '@reflore/app/core/interfaces/filter.interface';
import { iFireOccurrenceResponse } from '@reflore/app/core/interfaces/fire-occurrence.interface';
import { iPaginatedResponse, iPaginationMeta } from '@reflore/app/core/interfaces/pagination.interface';
import { FireOccurrenceService } from '@reflore/app/shared/services/fire-occurrence.service';
import { LoadingService } from '@reflore/app/shared/services/loading.service';
import { LoggerService } from '@reflore/app/shared/services/logger.service';
import { MembersService } from '@reflore/app/shared/services/members.service';
import { MonthService } from '@reflore/app/shared/services/month.service';
import { NotificationsService } from '@reflore/app/shared/services/notifications.service';
import { SharedModule } from '@reflore/app/shared/shared.module';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { catchError, finalize, forkJoin, Observable, of, tap } from 'rxjs';

@Component({
  selector: 'app-list-form-admin',
  imports: [SharedModule],
  templateUrl: './list-form.component.html',
  styleUrls: ['./list-form.component.scss'],
  standalone: true
})
export class ListFormComponent {
  #fireOccurrenceService = inject(FireOccurrenceService);
  #notificationsService = inject(NotificationsService);
  #memberService = inject(MembersService);
  #logger = inject(LoggerService);
  #toastr = inject(ToastrService);
  #spinnerService = inject(NgxSpinnerService);
  #monthService = inject(MonthService);
  #modalService = inject(NgbModal);

  protected loadingService = inject(LoadingService);

  protected selectedFireOccurrence: iFireOccurrenceResponse = {} as iFireOccurrenceResponse;
  protected allData$: Observable<{
    fireOccurrence: iPaginatedResponse<iFireOccurrenceResponse>;
    companiesWithoutFire: string[];
  }> = new Observable<{ fireOccurrence: iPaginatedResponse<iFireOccurrenceResponse>; companiesWithoutFire: string[] }>();

  protected pagination: iPaginationMeta = {
    total: 0,
    page: 1,
    limit: 5
  };
  protected filter: iFilter = {
    company: '',
    year: '',
    month: ''
  };
  protected companies: string[] = [];

  constructor() {
    this._fetchData();
    this._fetchDataCompany();
  }

  private _fetchData(): void {
    this.#spinnerService.show();
    this.allData$ = forkJoin({
      fireOccurrence: this.#fireOccurrenceService.getFormFireOccurrenceByFilter(this.filter, this.pagination.page, this.pagination.limit),
      companiesWithoutFire: this.#fireOccurrenceService.getCompaniesWithoutFireInCurrentMonth()
    }).pipe(
      tap(({ fireOccurrence, companiesWithoutFire }) => {
        this.#logger.info('ListFormComponent: Get Form Fire Occurrence', fireOccurrence);
        this.pagination.total = fireOccurrence.total;
        this.pagination.limit = fireOccurrence.limit;

        this.#logger.info('ListFormComponent: Get Companies Without Fire', companiesWithoutFire);
      }),
      catchError((error) => {
        this.#logger.error('ListFormComponent: ', error);
        this.#toastr.error('Erro ao carregar dados', 'Erro!');
        return of({ fireOccurrence: {} as iPaginatedResponse<iFireOccurrenceResponse>, companiesWithoutFire: [] as string[] });
      }),
      finalize(() => this.#spinnerService.hide())
    );
  }

  private _fetchDataCompany(): void {
    this.#spinnerService.show();
    this.#memberService
      .getCompany()
      .pipe(
        tap((response) => {
          this.#logger.info('DashboardComponent: Get Company', response);
          this.companies = response;
        }),
        catchError((error) => {
          this.#logger.error('DashboardComponent: ', error);
          this.#toastr.error('Erro ao carregar dados', 'Erro!');
          return [];
        }),
        finalize(() => this.#spinnerService.hide())
      )
      .subscribe();
  }

  getMonthName(month: number): string {
    return this.#monthService.getMonths().find((m) => m.value === month)?.name || '';
  }

  onPageChange(page: number): void {
    this.pagination.page = page;
    this._fetchData();
  }

  onLimitChange(limit: number): void {
    this.pagination.limit = limit;
    this.pagination.page = 1; // Reinicia na primeira página
    this._fetchData();
  }

  openModal(content: unknown, item: iFireOccurrenceResponse): void {
    this.selectedFireOccurrence = item;
    this.#modalService.open(content, {
      size: 'xl',
      centered: true,
      scrollable: true
    });
  }

  onDateChange(date: Date): void {
    if (!date) {
      this.filter.year = this.filter.month = '';
    } else {
      this.filter.year = date.getFullYear().toString();
      this.filter.month = (date.getMonth() + 1).toString();
    }
    this._fetchData();
  }

  onCompanyChange(event: Event): void {
    this.filter.company = (event.target as HTMLInputElement).value;
    this._fetchData();
  }

  sendNotification(): void {
    this.loadingService.start();
    this.#notificationsService.sendNotificationToUsersWithoutFireOccurrence().pipe(
      tap((response) => {
        this.#logger.info('DashboardComponent: Send Notification', response);
        this.#toastr.success('Notificação enviada com sucesso', 'Sucesso!');
      }),
      catchError((error) => {
        this.#logger.error('DashboardComponent: ', error);
        this.#toastr.error('Erro ao enviar notificação', 'Erro!');
        return [];
      }),
      finalize(() => {
        this.loadingService.stop();
      })
    ).subscribe();
  }
}
