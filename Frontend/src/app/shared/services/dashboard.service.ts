import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { iDashboard } from '@reflore/app/core/interfaces/dashboard.interface';
import { iFilter } from '@reflore/app/core/interfaces/filter.interface';
import { environment } from '@reflore/environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  #http = inject(HttpClient);

  /**
   * Busca o dashboard de ocorrências de incêndios florestais.
   * O dashboard é composto por n meros de ocorrências, áreas
   * afetadas e outras informa es relevantes.
   *
   * @param {iFilter} filter - Filtros para a busca do dashboard.
   * @returns {Observable<iDashboard[]>} - Observable que emite o
   * dashboard no formato de um array de `iDashboard`.
   */
  getDashboard(filter: iFilter): Observable<iDashboard> {
    const params = Object.entries(filter).reduce((httpParams, [key, value]) => {
      // Se o valor do filtro for verdadeiro, adiciona o parâmetro
      // à lista de parâmetro.
      return value ? httpParams.set(key, value) : httpParams;
    }, new HttpParams());

    return this.#http.get<iDashboard>(`${environment.base_url}/fire-occurrences/dashboard`, { params });
  }
}
