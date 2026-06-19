import { Component, inject } from '@angular/core';
import { iMemberResponse } from '@reflore/app/core/interfaces/member.interface';
import { iPaginatedResponse, iPaginationMeta } from '@reflore/app/core/interfaces/pagination.interface';
import { eUserStatus } from '@reflore/app/shared/enums/user-status.enum';
import { LoggerService } from '@reflore/app/shared/services/logger.service';
import { MembersService } from '@reflore/app/shared/services/members.service';
import { SharedModule } from '@reflore/app/shared/shared.module';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { catchError, EMPTY, finalize, Observable, tap } from 'rxjs';

@Component({
  selector: 'app-list-members',
  imports: [SharedModule],
  templateUrl: './list-members.component.html',
  styleUrls: ['./list-members.component.scss'],
  standalone: true
})
export class ListMembersComponent {
  #logger = inject(LoggerService);
  #toastr = inject(ToastrService);
  #spinnerService = inject(NgxSpinnerService);
  #membersService = inject(MembersService);

  protected members$: Observable<iPaginatedResponse<iMemberResponse>> = new Observable<iPaginatedResponse<iMemberResponse>>();
  protected pagination: iPaginationMeta = {
    total: 0,
    page: 1,
    limit: 5
  };
  protected statusMember = eUserStatus;

  constructor() {
    this._fetchData();
  }

  private _fetchData(): void {
    this.#spinnerService.show();
    this.members$ = this.#membersService.getMembers(this.pagination.page, this.pagination.limit).pipe(
      tap((response) => {
        this.#logger.info('ListMembersComponent: ', response);
        this.pagination.total = response.total;
        this.pagination.limit = response.limit;
      }),
      catchError((error) => {
        this.#logger.error('ListMembersComponent: ', error);
        this.#toastr.error('Erro ao carregar dados', 'Erro!');
        return [];
      }),
      finalize(() => this.#spinnerService.hide())
    );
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

  submitMemberApproval(memberId: string, approved: boolean): void {
    this.#spinnerService.show();
    this.#membersService
      .setMemberApproval(memberId, approved)
      .pipe(
        tap((response) => {
          this.#logger.info('ListMembersComponent: ', response);
          this.#toastr.success('Membro' + (approved ? ' APROVADO' : ' REPROVADO') + ' com sucesso!', 'Sucesso!');
          this._fetchData();
        }),
        catchError((error) => {
          this.#logger.error('ListMembersComponent: ', error);
          this.#toastr.error('Erro ao aprovar membro', 'Erro!');
          return EMPTY;
        }),
        finalize(() => {
          this.#spinnerService.hide();
        })
      )
      .subscribe();
  }
}
