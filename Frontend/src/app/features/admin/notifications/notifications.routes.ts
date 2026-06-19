import { Route } from '@angular/router';
import { CreateNotificationsAdminComponent } from './components/create-notifications/create-notifications-admin.component';
import { NotificationsComponent } from './notifications.component';
import { ListNotificationsAdminComponent } from './components/list-notifications/list-notifications-admin.component';

export const NOTIFICATIONS_ROUTES: Route[] = [
  {
    path: '',
    component: NotificationsComponent,
    children: [
      {
        path: '',
        redirectTo: 'create',
        pathMatch: 'full'
      },
      {
        path: 'create',
        component: CreateNotificationsAdminComponent
      },
      {
        path: 'list',
        component: ListNotificationsAdminComponent
      }
    ]
  }
];
