// angular import
import { Component, inject, OnInit } from '@angular/core';

// service import
import { DashboardService } from '@reflore/app/shared/services/dashboard.service';
import { LoggerService } from '@reflore/app/shared/services/logger.service';
import { AuthService } from '@reflore/app/core/services/auth.service';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { catchError, finalize, of, tap } from 'rxjs';
import { iDashboard } from '@reflore/app/core/interfaces/dashboard.interface';
import { iFilter } from '@reflore/app/core/interfaces/filter.interface';

// project import

declare const AmCharts;

import '../../../../assets/charts/amchart/amcharts.js';
import '../../../../assets/charts/amchart/ammap.min.js';
import '../../../../assets/charts/amchart/gauge.js';
import '../../../../assets/charts/amchart/light.js';
import '../../../../assets/charts/amchart/pie.min.js';
import '../../../../assets/charts/amchart/radar.js';
import '../../../../assets/charts/amchart/serial.js';
import '../../../../assets/charts/amchart/usaLow.js';
import '../../../../assets/charts/amchart/worldLow.js';

import { SharedModule } from '@reflore/app/shared/shared.module';
import mapColor from '@reflore/fake-data/map-color-data.json';
import dataJson from '@reflore/fake-data/map_data';
import { MembersService } from '@reflore/app/shared/services/members.service';
import { ApexAxisChartSeries, ApexNonAxisChartSeries, ApexXAxis, NgApexchartsModule } from 'ng-apexcharts';

@Component({
  selector: 'app-dashboard',
  imports: [SharedModule, NgApexchartsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  standalone: true
})
export class DashboardComponent implements OnInit {
  #dashboardService = inject(DashboardService);
  #memberService = inject(MembersService);
  #authService = inject(AuthService);
  #logger = inject(LoggerService);
  #toastr = inject(ToastrService);
  #spinnerService = inject(NgxSpinnerService);

  protected dashboard: iDashboard = {
    numberOccurrences: 0,
    numberOccurrencesOwnArea: 0,
    hectaresBurnedOwnArea: 0,
    hectaresBurnedTotalArea: 0,
    hectaresBurnedNeighborArea: 0,
    timesActedNeighborArea: 0,
    totalAnswered: 0,
    monthlyOccurrences: [{ month: 0, total: 0 }],
    hectaresByMonth: [{ month: 0, hectaresOwnArea: 0, hectaresNeighborArea: 0 }],
    ocorrencesByAreaType: [],
    hectaresByAreaType: []
  };

  protected companies: string[] = [];
  protected filter: iFilter = { company: '', year: '', month: '' };

  monthlySeries: ApexAxisChartSeries = [];
  monthlyXAxis: ApexXAxis = {};

  ocorrencesByAreaSeries: ApexNonAxisChartSeries = [];
  ocorrencesByAreaLabels: string[] = [];

  hectaresByAreaBarSeries: ApexAxisChartSeries = [];
  hectaresByAreaLabels: string[] = [];

  methodSeries: ApexAxisChartSeries = [];
  methodXAxis: ApexXAxis = {};

  hectaresComparisonSeries: ApexAxisChartSeries = [];
  hectaresComparisonXAxis: ApexXAxis = {};

  progressing = [
    {
      number: '5',
      amount: '384',
      progress: 70,
      progress_bg: 'progress-c-theme'
    },
    {
      number: '4',
      amount: '145',
      progress: 35,
      progress_bg: 'progress-c-theme'
    },
    {
      number: '3',
      amount: '24',
      progress: 25,
      progress_bg: 'progress-c-theme'
    },
    {
      number: '2',
      amount: '1',
      progress: 10,
      progress_bg: 'progress-c-theme'
    },
    {
      number: '1',
      amount: '0',
      progress: 0,
      progress_bg: 'progress-c-theme'
    }
  ];

  tables = [
    {
      src: 'assets/images/user/avatar-1.jpg',
      title: 'Isabella Christensen',
      text: 'Aprovação pendente',
      time: '11 MAIO 12:56',
      color: 'text-c-green'
    },
    {
      src: 'assets/images/user/avatar-2.jpg',
      title: 'Ida Jorgensen',
      text: 'Aprovação Rejeitada',
      time: '11 MAIO 10:35',
      color: 'text-c-red'
    },
    {
      src: 'assets/images/user/avatar-3.jpg',
      title: 'Mathilda Andersen',
      text: 'Aprovação pendente',
      time: '9 MAIO 17:38',
      color: 'text-c-green'
    },
    {
      src: 'assets/images/user/avatar-1.jpg',
      title: 'Karla Soreness',
      text: 'Aprovação Rejeitada',
      time: '19 MAIO 12:56',
      color: 'text-c-red'
    },
    {
      src: 'assets/images/user/avatar-2.jpg',
      title: 'Albert Andersen',
      text: 'Aprovação pendente',
      time: '21 JUNHO 12:56',
      color: 'text-c-green'
    }
  ];

  ngOnInit(): void {
    setTimeout(() => this._initAmCharts(), 500);
    this._fetchData();
    this._fetchDataCompany();
  }

  // public method
  get cardsGeral() {
    return [
      {
        id: 'total_answered',
        title: 'Total de Respostas',
        icon: 'feather icon-file-text text-c-green',
        amount: this.dashboard.totalAnswered,
        percentage: '',
        progress: 50,
        design: 'col-md-12',
        progress_bg: 'progress-c-theme'
      },
      {
        id: 'total_occurrences',
        title: 'Total de Ocorrência de Incêndio',
        icon: 'fas fa-fire text-c-red',
        amount: this.dashboard.numberOccurrences,
        percentage: '',
        progress: 100,
        design: 'col-md-6',
        progress_bg: 'progress-c-theme2'
      },
      {
        id: 'total_occurrences_own_area',
        title: 'Total de atuações em áreas de terceiros',
        icon: 'fas fa-fire text-c-red',
        amount: this.dashboard.timesActedNeighborArea,
        percentage: '',
        progress: 100,
        design: 'col-md-6',
        progress_bg: 'progress-c-theme2'
      }
    ];
  }

  get card() {
    return [
      {
        id: 'number_occurrences_own_area',
        design: 'border-bottom',
        number: this.dashboard.numberOccurrencesOwnArea,
        text: 'Número de Ocorrências de Incêndio em Área Própria (sob gestão da empresa)',
        icon: 'icon-shield text-white'
      },
      {
        id: 'number_occurrences_neighbor_area',
        design: 'border-bottom',
        number:
          this.dashboard.numberOccurrences - this.dashboard.numberOccurrencesOwnArea > 0
            ? this.dashboard.numberOccurrences - this.dashboard.numberOccurrencesOwnArea
            : 0,
        text: 'Número de Ocorrências de Incêndio em Área de Terceiros (sob gestão de empresas parceiras)',
        icon: 'icon-users text-white'
      }
    ];
  }

  get social_card() {
    return [
      {
        id: 'hectares_burned_total_area',
        design: 'col-md-12',
        icon: 'fas fa-tree text-c-green',
        amount: this.dashboard.hectaresBurnedTotalArea,
        percentage: '',
        color: 'text-c-green',
        target: this.dashboard.hectaresBurnedOwnArea,
        progress: 60,
        duration: this.dashboard.hectaresBurnedNeighborArea,
        progress2: 45,
        progress_bg: 'progress-c-theme',
        progress_bg_2: 'progress-c-theme2'
      }
      // {
      //   design: 'col-md-6',
      //   icon: 'fab fa-twitter text-c-blue',
      //   amount: '11,200',
      //   percentage: '+6.2%',
      //   color: 'text-c-purple',
      //   target: '34,185',
      //   progress: 40,
      //   duration: '4,567',
      //   progress2: 70,
      //   progress_bg: 'progress-c-theme',
      //   progress_bg_2: 'progress-c-theme2'
      // },
      // {
      //   design: 'col-md-6',
      //   icon: 'fab fa-google-plus-g text-c-red',
      //   amount: '10,500',
      //   percentage: '+5.9%',
      //   color: 'text-c-blue',
      //   target: '25,998',
      //   progress: 80,
      //   duration: '7,753',
      //   progress2: 50,
      //   progress_bg: 'progress-c-theme',
      //   progress_bg_2: 'progress-c-theme2'
      // }
    ];
  }

  onDateChange(date: Date | null): void {
    if (!date) {
      this.filter.year = this.filter.month = '';
    } else {
      this.filter.year = date.getFullYear().toString();
      this.filter.month = (date.getMonth() + 1).toString();
    }
    this._fetchData();
  }

  private _fetchData(): void {
    this.#spinnerService.show();
    this.#authService
      .getUserLogged()
      .pipe(
        tap((response) => {
          this.#logger.info('DashboardComponent Member: Get User logged ', response);
          this.filter.company = response.company;
          this._fetchDataDashboard();
        }),
        catchError((error) => {
          this.#logger.error('ProfileComponent:Get User logged', error);
          this.#toastr.error('Erro ao carregar perfil', 'Erro!');
          return [];
        }),
        finalize(() => this.#spinnerService.hide('spinnerFullScreen'))
      )
      .subscribe();
  }

  private _fetchDataDashboard(): void {
    this.#spinnerService.show();
    this.#dashboardService
      .getDashboard(this.filter)
      .pipe(
        tap((response) => {
          this.#logger.info('DashboardComponent Member: Get Dashboard', response);
          this.dashboard = response;

          this._buildMonthlySeries(response.monthlyOccurrences);
          this._buildHectaresComparison(response.hectaresByMonth);
          this._buildOccurenceByArea(response.ocorrencesByAreaType);
          this._buildHectaresByArea(response.hectaresByAreaType);
        }),
        catchError((error) => {
          this.#logger.error('DashboardComponent: Get Dashboard', error);
          this.#toastr.error('Erro ao carregar dados', 'Erro!');
          return of([]);
        }),
        finalize(() => this.#spinnerService.hide())
      )
      .subscribe();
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
          this.#logger.error('DashboardComponent: Get Company', error);
          this.#toastr.error('Erro ao carregar empresas', 'Erro!');
          return of([]);
        }),
        finalize(() => this.#spinnerService.hide())
      )
      .subscribe();
  }

  private _buildMonthlySeries(monthlyOccurrences: any[]): void {
    const sorted = [...monthlyOccurrences].sort((a, b) => a.month - b.month);
    this.monthlySeries = [
      {
        name: 'Ocorrências',
        data: sorted.map((item) => item.total)
      }
    ];
    this.monthlyXAxis = {
      categories: sorted.map((item) => this._getMonthName(item.month))
    };
  }

  private _buildHectaresComparison(hectaresByMonth: any[]): void {
    const sorted = [...hectaresByMonth].sort((a, b) => a.month - b.month);
    this.hectaresComparisonSeries = [
      { name: 'Área Própria', data: sorted.map((item) => item.hectaresOwnArea) },
      { name: 'Área Vizinha', data: sorted.map((item) => item.hectaresNeighborArea) }
    ];
    this.hectaresComparisonXAxis = {
      categories: sorted.map((item) => this._getMonthName(item.month))
    };
  }

  private _buildOccurenceByArea(ocorrencesByAreaType: any[]): void {
    this.ocorrencesByAreaSeries = ocorrencesByAreaType.map((item) => item.value);
    this.ocorrencesByAreaLabels = ocorrencesByAreaType.map((item) => item.label);
  }

  private _buildHectaresByArea(hectaresByAreaType: any[]): void {
    const data = hectaresByAreaType.map((item) => item.hectares);
    const labels = hectaresByAreaType.map((item) => item.label);

    this.hectaresByAreaLabels = labels;

    // Ajustar para o formato esperado por gráfico de barras
    this.hectaresByAreaBarSeries = [
      {
        name: 'Hectares',
        data: data
      }
    ];
  }

  private _getMonthName(month: number): string {
    const date = new Date(2000, month - 1);
    const name = date.toLocaleString('pt-BR', { month: 'long' });
    return name.charAt(0).toUpperCase() + name.slice(1);
  }

  private _initAmCharts(): void {
    // Mapa WorldLow
    const latlong = dataJson;
    const mapData = mapColor;

    const min = Math.min(...mapData.map((item) => item.value));
    const max = Math.max(...mapData.map((item) => item.value));

    const images = mapData.map((dataItem) => {
      const value = dataItem.value;
      const size = this._calculateBulletSize(value, min, max);
      const id = dataItem.code;
      return {
        type: 'circle',
        theme: 'light',
        width: size,
        height: size,
        color: dataItem.color,
        longitude: latlong[id].longitude,
        latitude: latlong[id].latitude,
        title: `${dataItem.name}</br> [ ${value} ]`,
        value
      };
    });

    AmCharts.makeChart('world-low', {
      type: 'map',
      projection: 'eckert6',
      dataProvider: { map: 'worldLow', images },
      export: { enabled: true }
    });

    // Widget Line Chart
    const chartDatac = [
      { day: 'Mon', value: 60 },
      { day: 'Tue', value: 45 },
      { day: 'Wed', value: 70 },
      { day: 'Thu', value: 55 },
      { day: 'Fri', value: 70 },
      { day: 'Sat', value: 55 },
      { day: 'Sun', value: 70 }
    ];

    AmCharts.makeChart('widget-line-chart', {
      type: 'serial',
      fontSize: 15,
      dataProvider: chartDatac,
      categoryField: 'day',
      categoryAxis: { color: '#fff', gridAlpha: 0, axisAlpha: 0, lineAlpha: 0, offset: -20, inside: true },
      valueAxes: [{ fontSize: 0, gridAlpha: 0, axisAlpha: 0, minimum: 0, maximum: 100 }],
      graphs: [
        {
          type: 'line',
          valueField: 'value',
          lineColor: '#ffffff',
          lineAlpha: 1,
          lineThickness: 3,
          fillAlphas: 0,
          showBalloon: true,
          balloonText: '<span style="font-size:18px;">[[value]]</span>'
        }
      ]
    });
  }

  private _calculateBulletSize(value: number, min: number, max: number): number {
    const minBulletSize = 3;
    const maxBulletSize = 70;
    const maxSquare = maxBulletSize ** 2 * 2 * Math.PI;
    const minSquare = minBulletSize ** 2 * 2 * Math.PI;
    let square = ((value - min) / (max - min)) * (maxSquare - minSquare) + minSquare;
    square = Math.max(square, minSquare);
    return Math.sqrt(square / (Math.PI * 8));
  }
}
