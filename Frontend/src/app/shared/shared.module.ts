import { CommonModule, registerLocaleData } from '@angular/common';
import { LOCALE_ID, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterLinkWithHref, RouterOutlet } from '@angular/router';
import { NgxMaskDirective, NgxMaskPipe } from 'ngx-mask';

// TODO: CRIAR UM ARQUIVO DE CONFIGURACOES DO LOCALE
import localePt from '@angular/common/locales/pt';

// COMPONENTS
import { NgxSpinnerModule } from 'ngx-spinner';
import { NgBoostrapModule } from './components/ng-bootstrap/ng-bootstrap.module';
import { NgSelectModule } from './components/ng-select/ng-select.module';
import { PaginationComponent } from './components/pagination/pagination.component';
import { NgxBoostrapModule } from './components/ngx-bootstrap/ngx-bootstrap.module';
import { MonthYearPickerComponent } from './components/month-year-picker/month-year-picker.component';
import { RepeatIntervalPipe } from './pipes/repeat-interval.pipe';
import { PhonePipe } from './pipes/phone.pipe';

registerLocaleData(localePt);

@NgModule({
  imports: [
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    RouterLinkWithHref,
    RouterOutlet,
    NgBoostrapModule,
    NgxBoostrapModule,
    NgSelectModule,
    NgxMaskDirective,
    NgxMaskPipe,
    NgxSpinnerModule,
    PaginationComponent,
    MonthYearPickerComponent,
    RepeatIntervalPipe,
    PhonePipe
  ],
  declarations: [],
  providers: [{ provide: LOCALE_ID, useValue: 'pt-br' }],
  exports: [
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    RouterLinkWithHref,
    RouterOutlet,
    NgBoostrapModule,
    NgxBoostrapModule,
    NgSelectModule,
    NgxMaskDirective,
    NgxMaskPipe,
    NgxSpinnerModule,
    PaginationComponent,
    MonthYearPickerComponent,
    RepeatIntervalPipe,
    PhonePipe
  ]
})
export class SharedModule {}
