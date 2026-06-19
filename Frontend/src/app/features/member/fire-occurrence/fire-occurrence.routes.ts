import { Route } from '@angular/router';
import { FireOccurrenceComponent } from './fire-occurrence.component';
import { SecureFormComponent } from './components/secure-form/secure-form.component';
import { ListFormComponent } from './components/list-form/list-form.component';

export const FIRE_OCCURRENCE_ROUTES: Route[] = [
  {
    path: '',
    component: FireOccurrenceComponent,
    children: [
      {
        path: '',
        redirectTo: 'register',
        pathMatch: 'full'
      },
      {
        path: 'register',
        component: SecureFormComponent
      },
      {
        path: 'list',
        component: ListFormComponent
      }
    ]
  }
];
