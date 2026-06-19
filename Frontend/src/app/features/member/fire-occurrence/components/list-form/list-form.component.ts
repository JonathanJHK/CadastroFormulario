import { Component, inject } from '@angular/core';
import { iFireOccurrenceResponse } from '@reflore/app/core/interfaces/fire-occurrence.interface';
import { iPaginatedResponse, iPaginationMeta } from '@reflore/app/core/interfaces/pagination.interface';
import { FireOccurrenceService } from '@reflore/app/shared/services/fire-occurrence.service';
import { LoggerService } from '@reflore/app/shared/services/logger.service';
import { SharedModule } from '@reflore/app/shared/shared.module';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { catchError, finalize, Observable, tap } from 'rxjs';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { MonthService } from '@reflore/app/shared/services/month.service';
import { iFilter } from '@reflore/app/core/interfaces/filter.interface';

@Component({
  selector: 'app-list-form',
  imports: [SharedModule],
  templateUrl: './list-form.component.html',
  styleUrls: ['./list-form.component.scss'],
  standalone: true
})
export class ListFormComponent {
  #fireOccurrenceService = inject(FireOccurrenceService);
  #logger = inject(LoggerService);
  #toastr = inject(ToastrService);
  #spinnerService = inject(NgxSpinnerService);
  #monthService = inject(MonthService);
  #modalService = inject(NgbModal);

  protected selectedFireOccurrence: iFireOccurrenceResponse = {} as iFireOccurrenceResponse;
  protected fireOccurrence$: Observable<iPaginatedResponse<iFireOccurrenceResponse>> = new Observable<
    iPaginatedResponse<iFireOccurrenceResponse>
  >();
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

  constructor() {
    this._fetchData();
  }

  private _fetchData(): void {
    this.#spinnerService.show();
    this.fireOccurrence$ = this.#fireOccurrenceService.getFormFireOccurrenceByCompanyAndFilter(this.filter, this.pagination.page, this.pagination.limit).pipe(
      tap((response) => {
        this.#logger.info('ListFormComponent: ', response);
        this.pagination.total = response.total;
        this.pagination.limit = response.limit;
      }),
      catchError((error) => {
        this.#logger.error('ListFormComponent: ', error);
        this.#toastr.error('Erro ao carregar dados', 'Erro!');
        return [];
      }),
      finalize(() => this.#spinnerService.hide())
    );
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
}
