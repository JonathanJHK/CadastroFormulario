import { HttpInterceptorFn } from '@angular/common/http';
import { HttpEvent, HttpResponse } from '@angular/common/http';
import { map, Observable } from 'rxjs';

export const responseInterceptor: HttpInterceptorFn = (req, next): Observable<HttpEvent<any>> => {
  return next(req).pipe(
    map((event) => {
      if (event instanceof HttpResponse) {
        // Verifica se a resposta tem 'object' e 'message'
        if (event.body && 'object' in (event.body as any) && 'message' in (event.body as any)) {
          return event.clone({ body: (event.body as any).object });
        }
      }
      return event;
    })
  );
};
