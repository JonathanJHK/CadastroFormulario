import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { iMemberPayload, iMemberRegisterPayload, iMemberResponse } from '@reflore/app/core/interfaces/member.interface';
import { iPaginatedResponse } from '@reflore/app/core/interfaces/pagination.interface';
import { environment } from '@reflore/environments/environment';
import { Observable } from 'rxjs';
import { eUserStatus } from '../enums/user-status.enum';

@Injectable({
  providedIn: 'root'
})
export class MembersService {
  #http = inject(HttpClient);

  register(formMemberRegister: iMemberRegisterPayload): Observable<iMemberResponse> {
    return this.#http.post<iMemberResponse>(`${environment.base_url}/users/register`, formMemberRegister);
  }

  createUser(formMemberRegister: iMemberPayload): Observable<iMemberResponse> {
    return this.#http.post<iMemberResponse>(`${environment.base_url}/users`, formMemberRegister);
  }

  getMembers(page = 1, limit = 10): Observable<iPaginatedResponse<iMemberResponse>> {
    const params = new HttpParams().set('page', page.toString()).set('limit', limit.toString());
    return this.#http.get<iPaginatedResponse<iMemberResponse>>(`${environment.base_url}/users`, { params });
  }
  getAllMembers(): Observable<iMemberResponse[]> {
    return this.#http.get<iMemberResponse[]>(`${environment.base_url}/users`);
  }

  getCompany(): Observable<string[]> {
    return this.#http.get<string[]>(`${environment.base_url}/users/companies`);
  }

  getMemberByStatus(status : eUserStatus, page?, limit?): Observable<iPaginatedResponse<iMemberResponse>> {
    const params = new HttpParams().set('page', page?.toString() || '').set('limit', limit?.toString() || '');
    return this.#http.get<iPaginatedResponse<iMemberResponse>>(`${environment.base_url}/users/status/` + status, { params });
  }

  setMemberApproval(userId: string, approved: boolean): Observable<iMemberResponse> {
    return this.#http.put<iMemberResponse>(`${environment.base_url}/users/${userId}/approval`, { approved });
  }
}
