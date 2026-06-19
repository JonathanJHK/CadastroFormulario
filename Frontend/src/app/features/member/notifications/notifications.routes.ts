import { Route } from '@angular/router';
import { NotificationsMemberComponent } from './notifications.component';
import { ListNotificationsMemberComponent } from './components/list-notifications/list-notifications-member.component';

export const NOTIFICATIONS_MEMBER_ROUTES: Route[] = [
  {
    path: '',
    component: NotificationsMemberComponent,
    children: [
      {
        path: '',
        redirectTo: 'list',
        pathMatch: 'full'
      },
      {
        path: 'list',
        component: ListNotificationsMemberComponent
      }
    ]
  }
];
