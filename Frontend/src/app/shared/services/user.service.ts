import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { iChangePasswordPayload } from '@reflore/app/core/interfaces/change-password.interface';
import { iUserLogged, iUserProfileUpdatePayload, iUserProfileUpdateResponse } from '@reflore/app/core/interfaces/user.interface';
import { environment } from '@reflore/environments/environment';
import { Observable, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  #http = inject(HttpClient);
  private userLoggedSubject = new Subject<iUserLogged>();

  getUserLogged(): Observable<iUserLogged> {
    return this.userLoggedSubject.asObservable();
  }

  setUserLogged(user: iUserLogged): void {
    this.userLoggedSubject.next(user);
  }

  updateUser(id: string, formProfileUpdate: iUserProfileUpdatePayload): Observable<iUserProfileUpdateResponse> {
    return this.#http.put<iUserProfileUpdateResponse>(`${environment.base_url}/users/${id}`, formProfileUpdate);
  }

  changePassword(formChangePassword: iChangePasswordPayload): Observable<void> {
    return this.#http.put<void>(`${environment.base_url}/users/change-password`, formChangePassword);
  }
}
