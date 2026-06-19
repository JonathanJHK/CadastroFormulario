import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { iCity } from '@reflore/app/core/interfaces/cities.interface';
import { iFormFireOccurrencePayload } from '@reflore/app/core/interfaces/fire-occurrence.interface';
import { iMethodologies } from '@reflore/app/core/interfaces/methodologies.interface';
import { iReasonsFireOccurrence } from '@reflore/app/core/interfaces/reasons-fire-occurrence.interface';
import { iSupply } from '@reflore/app/core/interfaces/supply.interface';
import { AuthService } from '@reflore/app/core/services/auth.service';
import { CityService } from '@reflore/app/shared/services/cities.service';
import { FireOccurrenceService } from '@reflore/app/shared/services/fire-occurrence.service';
import { LoadingService } from '@reflore/app/shared/services/loading.service';
import { LoggerService } from '@reflore/app/shared/services/logger.service';
import { MonthService } from '@reflore/app/shared/services/month.service';
import { SharedModule } from '@reflore/app/shared/shared.module';
import { BsDatepickerConfig, BsDatepickerViewMode, BsLocaleService } from 'ngx-bootstrap/datepicker';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { catchError, finalize, forkJoin, Observable, of, tap } from 'rxjs';
import { defineLocale } from 'ngx-bootstrap/chronos';
import { ptBrLocale } from 'ngx-bootstrap/locale';
import { DatePipe } from '@angular/common';
defineLocale('pt-br', ptBrLocale);

@Component({
  selector: 'app-secure-form',
  imports: [SharedModule],
  templateUrl: './secure-form.component.html',
  styleUrls: ['./secure-form.component.scss'],
  providers: [DatePipe],
  standalone: true
})
export class SecureFormComponent {
  #monthService = inject(MonthService);
  #cityService = inject(CityService);
  #fireOccurrenceService = inject(FireOccurrenceService);
  #formBuilderService = inject(NonNullableFormBuilder);
  #authService = inject(AuthService);
  #logger = inject(LoggerService);
  #toastr = inject(ToastrService);
  #route = inject(ActivatedRoute);
  #spinnerService = inject(NgxSpinnerService);
  #localeService = inject(BsLocaleService);
  #datePipe = inject(DatePipe);
  private cdr = inject(ChangeDetectorRef);
  protected loadingService = inject(LoadingService);

  protected allData$: Observable<{
    cities: iCity[];
    identificationMethodologies: iMethodologies[];
    supplies: iSupply[];
    reasonsFireOccurrence: iReasonsFireOccurrence[];
  }>;

  protected months: { name: string; value: number }[] = this.#monthService.getMonths();
  protected datePickerValue: Date = new Date();
  readonly minMode: BsDatepickerViewMode = 'month';
  protected bsConfig: Partial<BsDatepickerConfig> = {
    minMode: this.minMode,
    dateInputFormat: 'MM/YYYY',
    showTodayButton: true,
    todayButtonLabel: 'Hoje',
    containerClass: 'theme-default',
    maxDate: new Date()
  };

  protected formFireOccurrence = this.#formBuilderService.group({
    formId: [''],
    responsibleName: ['', [Validators.required]],
    companyName: ['', [Validators.required]],
    month: ['1', [Validators.required]],
    year: ['2025', [Validators.required]],
    occurred: [false, [Validators.required]],
    numberOccurrences: [0],
    numberOccurrencesOwnArea: [0],
    hectaresBurnedOwnArea: [0],
    actedNeighborArea: [false],
    timesActedNeighborArea: [0],
    hectaresBurnedNeighborArea: [0],
  });

  private localeService = inject(BsLocaleService).use('pt-br');

  constructor() {
    this._setFormId();
    this._fetchAllData();
    this.#localeService.use('pt-br');
  }

  protected formattedDate(date: Date): string {
    const raw = this.#datePipe.transform(date, 'MMMM yyyy', '') ?? '';
    return raw.replace(' ', ' de ').replace(/^\w/, (c) => c.toUpperCase());
  }

  protected onDateChange(date: Date): void {
    this.formFireOccurrence.patchValue({
      month: (date?.getMonth() + 1 || '').toString(),
      year: (date?.getFullYear() || '').toString()
    });
  }

  /**
   * Define o id do formulário
   */
  private _setFormId(): void {
    // Obtém o id da rota e define no formulário
    this.formFireOccurrence.patchValue({
      formId: this.#route.snapshot.paramMap.get('id')
    });
  }

  private _fetchAllData(): void {
    this.#spinnerService.show('spinnerFullScreen');

    this.allData$ = forkJoin({
      userLogged: this.#authService.getUserLogged(),
      cities: this.#cityService.getCities(),
      identificationMethodologies: this.#fireOccurrenceService.getMethodologies(),
      supplies: this.#fireOccurrenceService.getSupplies(),
      reasonsFireOccurrence: this.#fireOccurrenceService.getReasonsFireOccurrence()
    }).pipe(
      tap(({ userLogged, cities, identificationMethodologies, supplies, reasonsFireOccurrence }) => {
        this.#logger.info(
          'SecureFormComponent: ',
          'Fetch All Data\n',
          'Company:\n',
          userLogged.company,
          'Cities:\n',
          cities,
          '\nMethodologies:\n',
          identificationMethodologies,
          '\nSupplies:\n',
          supplies,
          '\nReasons Fire Occurrence:\n',
          reasonsFireOccurrence
        );

        this.formFireOccurrence.patchValue({
          companyName: userLogged.company
        });
      }),
      catchError((error) => {
        this.#logger.error('SecureFormComponent: ', error);
        this.#toastr.error('Erro ao carregar dados', 'Erro!');
        return of({ userLogged: null, cities: [], identificationMethodologies: [], supplies: [], reasonsFireOccurrence: [] });
      }),
      finalize(() => this.#spinnerService.hide('spinnerFullScreen'))
    );
  }

  /**
   * Event handler para o toggle de "Houve ocorrências de incêndios durante o mês de **** nas áreas de gestão de sua empresa?"
   * @param event Evento do toggle
   */
  protected onFireOccurrenceChange(value: boolean): void {
    const fireOccurred = value; // Verifica se foi marcado "Sim"

    // Campos que devem sempre ser obrigatórios
    this.formFireOccurrence.get('responsibleName')?.setValidators([Validators.required]);
    this.formFireOccurrence.get('companyName')?.setValidators([Validators.required]);
    this.formFireOccurrence.get('month')?.setValidators([Validators.required]);
    this.formFireOccurrence.get('occurred')?.setValidators([Validators.required]);

    if (fireOccurred) {
      // Adiciona Validators.required para os demais campos se "Sim" for marcado
      this.formFireOccurrence.get('numberOccurrences')?.setValidators([Validators.required, Validators.min(1)]);
      this.formFireOccurrence.get('numberOccurrencesOwnArea')?.setValidators([Validators.required, Validators.min(1)]);
      this.formFireOccurrence.get('hectaresBurnedOwnArea')?.setValidators([Validators.required, Validators.min(1)]);
      this.formFireOccurrence.get('actedNeighborArea')?.setValidators([Validators.required]);
      this.formFireOccurrence.get('timesActedNeighborArea')?.setValidators([Validators.required, Validators.min(0)]);
      this.formFireOccurrence.get('hectaresBurnedNeighborArea')?.setValidators([Validators.required, Validators.min(0)]);
      this.formFireOccurrence.get('hectaresBurnedTotalArea')?.setValidators([Validators.required, Validators.min(1)]);

      this.onActedNeighborAreaChange(false);
      this.formFireOccurrence.patchValue({
        actedNeighborArea: false
      });
    } else {
      // Remove os Validators extras se "Não" for marcado
      this.formFireOccurrence.get('numberOccurrences')?.clearValidators();
      this.formFireOccurrence.get('numberOccurrencesOwnArea')?.clearValidators();
      this.formFireOccurrence.get('hectaresBurnedOwnArea')?.clearValidators();
      this.formFireOccurrence.get('actedNeighborArea')?.clearValidators();
      this.formFireOccurrence.get('timesActedNeighborArea')?.clearValidators();
      this.formFireOccurrence.get('hectaresBurnedNeighborArea')?.clearValidators();
      this.formFireOccurrence.get('hectaresBurnedTotalArea')?.clearValidators();

      this.formFireOccurrence.patchValue({
        numberOccurrences: 0,
        numberOccurrencesOwnArea: 0,
        hectaresBurnedOwnArea: 0,
        actedNeighborArea: false,
        timesActedNeighborArea: 0,
        hectaresBurnedNeighborArea: 0,
      });
    }

    // Atualiza os validadores e verifica novamente o estado do formulário
    this.formFireOccurrence.updateValueAndValidity();
    // Verifica o estado do formulário
    this.cdr.markForCheck();
  }

  protected onActedNeighborAreaChange(value: boolean): void {
    if (value) {
      this.formFireOccurrence.get('timesActedNeighborArea')?.setValidators([Validators.required, Validators.min(1)]);
      this.formFireOccurrence.get('hectaresBurnedNeighborArea')?.setValidators([Validators.required, Validators.min(1)]);
    } else {
      this.formFireOccurrence.get('timesActedNeighborArea')?.setValidators([Validators.required, Validators.min(0)]);
      this.formFireOccurrence.get('hectaresBurnedNeighborArea')?.setValidators([Validators.required, Validators.min(0)]);
      this.formFireOccurrence.patchValue({
        timesActedNeighborArea: 0,
        hectaresBurnedNeighborArea: 0,
      });
    }
    // Atualiza os validadores e verifica novamente o estado do formulário
    this.formFireOccurrence.updateValueAndValidity();
    // Verifica o estado do formulário
    this.cdr.markForCheck();
  }

  get isFormInvalid(): boolean {
    return !this.formFireOccurrence.valid || this.loadingService.loading();
  }

  private resetForm(): void {
    this.formFireOccurrence.patchValue({
      occurred: false,
      numberOccurrences: 0,
      numberOccurrencesOwnArea: 0,
      hectaresBurnedOwnArea: 0,
      actedNeighborArea: false,
      timesActedNeighborArea: 0,
      hectaresBurnedNeighborArea: 0,
    });
  }

  /**
   * Função para enviar o formulário de ocorrência de incêndios para o servidor
   */
  protected onSubmitFireOccurrence(): void {
    if (this.formFireOccurrence.valid) {
      // Mostra o loading
      this.loadingService.start();
      this.#spinnerService.show('spinnerFullScreen');
      // Envia o formulário para o servidor
      this.#fireOccurrenceService
        .sendFormFireOccurrence(this.formFireOccurrence.value as iFormFireOccurrencePayload)
        .pipe(
          // Mostra mensagem de sucesso caso o formulário seja enviado com sucesso
          tap((response) => {
            this.#logger.info('SecureFormComponent:', response);
            this.#toastr.success('Formulário enviado com sucesso!', 'Sucesso!');
            // Limpa o formulário
            this.resetForm();
            this._setFormId();
            this.onFireOccurrenceChange(false);
          }),
          // Mostra mensagem de erro caso o formulário não seja enviado com sucesso
          catchError((error) => {
            this.#logger.error('SecureFormComponent: ', error);
            this.#toastr.error('Erro ao enviar formulário', 'Erro!');
            return [];
          }),
          // Para o loading
          finalize(() => {
            this.loadingService.stop();
            this.#spinnerService.hide('spinnerFullScreen');
          })
        )
        .subscribe();
    } else {
      // Mostra mensagem de erro caso o formulário seja inválido
      this.#toastr.error('Formulário inválido. Por favor, preencha todos os campos.', 'Erro!');
    }
  }
}
