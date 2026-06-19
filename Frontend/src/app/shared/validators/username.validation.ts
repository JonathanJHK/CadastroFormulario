import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
import { environment } from '@reflore/environments/environment';
import { Observable, map } from 'rxjs';

export function usernameValidator(): AsyncValidatorFn {
  const http = inject(HttpClient);

  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    if (!control.value) {
      return new Observable<null>((observer) => observer.next(null));
    }

    return http
      .get<{ exists: boolean }>(`${environment.base_url}/users/check-username?username=${control.value}`)
      .pipe(map((response) => (response.exists ? { usernameTaken: true } : null)));
  };
}
