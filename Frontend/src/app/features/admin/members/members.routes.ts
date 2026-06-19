import { Route } from '@angular/router';
import { RegisterComponent } from './components/register/register.component';
import { ListMembersComponent } from './components/list/list-members.component';
import { MembersComponent } from './members.component';
import { ApprovalMembersComponent } from './components/approval/approval-members.component';

export const MEMBERS_ROUTES: Route[] = [
  {
    path: '',
    component: MembersComponent,
    children: [
      {
        path: '',
        redirectTo: 'register',
        pathMatch: 'full'
      },
      {
        path: 'register',
        component: RegisterComponent
      },
      {
        path: 'list',
        component: ListMembersComponent
      },
      {
        path: 'approval',
        component: ApprovalMembersComponent
      }
    ]
  }
];
