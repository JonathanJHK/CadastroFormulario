import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { iFilter } from '@reflore/app/core/interfaces/filter.interface';
import { iFireOccurrenceResponse, iFormFireOccurrencePayload } from '@reflore/app/core/interfaces/fire-occurrence.interface';
import { iMethodologies } from '@reflore/app/core/interfaces/methodologies.interface';
import { iPaginatedResponse } from '@reflore/app/core/interfaces/pagination.interface';
import { iReasonsFireOccurrence } from '@reflore/app/core/interfaces/reasons-fire-occurrence.interface';
import { iSupply } from '@reflore/app/core/interfaces/supply.interface';
import { environment } from '@reflore/environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FireOccurrenceService {
  #http = inject(HttpClient);

  private readonly reasonsOccurrence = [
    'Limpeza de pastagem',
    'Incêndio criminoso',
    'Curto circuito (linhas de alta tensão)',
    'Superaquecimento de equipamentos ou motores',
    'Lixo exposto ao plantio',
    'Descarga elétrica (raio)',
    'Proximidade da rodovia',
    'Queda de arvore',
    'Linha férrea',
    'Bitucas de cigarro',
    'Outro(s)'
  ];
  private readonly supplies = [
    'Abafadores',
    'Bombas costais',
    'Caminhão pipa',
    'Mangueiras',
    'Construção emergencial de aceiro',
    'Máquinas pesadas',
    'Aeronaves (avião / helicóptero)',
    'Combate pelo Corpo de Bombeiros',
    'Outro(s)'
  ];
  private readonly methodologies = [
    'Equipe em solo',
    'Imagens de torres de monitoramento',
    'Imagens ou focos de softwares de satélites',
    'Vizinhos ou pessoas próximas ao foco',
    'Outro(s)'
  ];

  getReasonsFireOccurrence(): Observable<iReasonsFireOccurrence[]> {
    return this.#http.get<iReasonsFireOccurrence[]>(`${environment.base_url}/reason-fire-occurrences`);
  }

  getSupplies(): Observable<iSupply[]> {
    return this.#http.get<iSupply[]>(`${environment.base_url}/supplies`);
  }

  getMethodologies(): Observable<iMethodologies[]> {
    return this.#http.get<iMethodologies[]>(`${environment.base_url}/identification-methodologies`);
  }

  getFormFireOccurrenceByFilter(filter: iFilter, page = 1, limit = 10): Observable<iPaginatedResponse<iFireOccurrenceResponse>> {
    const params = new HttpParams()
      .set('company', filter.company)
      .set('year', filter.year)
      .set('month', filter.month)
      .set('page', page.toString())
      .set('limit', limit.toString());
    return this.#http.get<iPaginatedResponse<iFireOccurrenceResponse>>(`${environment.base_url}/fire-occurrences`, { params });
  }

  getFormFireOccurrenceByCompanyAndFilter(filter: iFilter, page = 1, limit = 10): Observable<iPaginatedResponse<iFireOccurrenceResponse>> {
    const params = new HttpParams()
      .set('year', filter.year)
      .set('month', filter.month)
      .set('page', page.toString())
      .set('limit', limit.toString());
    return this.#http.get<iPaginatedResponse<iFireOccurrenceResponse>>(`${environment.base_url}/fire-occurrences/by-company`, { params });
  }

  sendFormFireOccurrence(formFireOccurrence: iFormFireOccurrencePayload): Observable<any> {
    return this.#http.post<any>(`${environment.base_url}/fire-occurrences`, formFireOccurrence);
  }

  getCompaniesWithoutFireInCurrentMonth(): Observable<string[]> {
    return this.#http.get<string[]>(`${environment.base_url}/fire-occurrences/companies-without-fire-occurrence-current-month`);
  }
}
