import { CommonModule, DatePipe } from '@angular/common';
import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { BsDatepickerConfig, BsDatepickerModule, BsLocaleService } from 'ngx-bootstrap/datepicker';
import { defineLocale } from 'ngx-bootstrap/chronos';
import { ptBrLocale } from 'ngx-bootstrap/locale';
defineLocale('pt-br', ptBrLocale);

@Component({
  selector: 'app-month-year-picker',
  imports: [CommonModule, BsDatepickerModule],
  providers: [DatePipe],
  templateUrl: './month-year-picker.component.html',
  styleUrls: ['./month-year-picker.component.scss'],
  standalone: true
})
export class MonthYearPickerComponent {
  #datePipe = inject(DatePipe);
  #localeService = inject(BsLocaleService);

  @Input() value: Date | null = null;
  @Output() dateChange = new EventEmitter<Date | null>();

  bsConfig: Partial<BsDatepickerConfig> = {
    minMode: 'month',
    dateInputFormat: 'MM/YYYY',
    showTodayButton: true,
    todayButtonLabel: 'Hoje',
    containerClass: 'theme-default',
    maxDate: new Date(),
    adaptivePosition: true
  };

  constructor() {
    this.#localeService.use('pt-br');
  }
  protected formattedDate(date: Date): string {
    const raw = this.#datePipe.transform(date, 'MMMM yyyy', '') ?? '';
    return raw.replace(' ', ' de ').replace(/^\w/, (c) => c.toUpperCase());
  }

  onDateChange(date: Date): void {
    this.value = date;
    this.dateChange.emit(date);
  }

  clearDate() {
    this.value = null;
    this.dateChange.emit(null);
  }
}
