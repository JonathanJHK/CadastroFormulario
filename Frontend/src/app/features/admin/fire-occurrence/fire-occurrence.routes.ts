import { Route } from '@angular/router';
import { ListFormComponent } from './components/list-form/list-form.component';
import { FireOccurrenceComponent } from './fire-occurrence.component';

export const FIRE_OCCURRENCE_ADMIN_ROUTES: Route[] = [
  {
    path: '',
    component: FireOccurrenceComponent,
    children: [
      {
        path: '',
        redirectTo: 'list',
        pathMatch: 'full'
      },
      {
        path: 'list',
        component: ListFormComponent
      }
    ]
  }
];
