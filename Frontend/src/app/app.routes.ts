import { Route } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { Error404Component } from './features/common/error404/error-404.component';
import { AdminComponent } from './layout/admin/admin.component';
import { DynamicLayoutComponent } from './layout/dynamic-layout/dynamic-layout.component';
import { GuestComponent } from './layout/guest/guest.component';
import { MemberComponent } from './layout/member/member.component';
import { eUserRole } from './shared/enums/user-role.enum';

export const appRoutes: Route[] = [
  // Rotas Publicas
  {
    path: '',
    component: GuestComponent,
    children: [
      {
        path: '',
        redirectTo: 'auth',
        pathMatch: 'full'
      },
      {
        path: 'auth',
        loadChildren: () => import('./features/member/authentication/authentication.module').then((m) => m.AuthenticationModule)
      },
      {
        path: 'access',
        loadChildren: () => import('./features/admin/authentication/authentication.module').then((m) => m.AuthenticationModule)
      }
    ]
  },
  // Rotas Protegidas (Autenticadas)
  {
    path: 'admin',
    component: AdminComponent,
    canActivate: [AuthGuard],
    data: { roles: [eUserRole.ADMIN] },
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/admin/dashboard/dashboard.component').then((c) => c.DashboardComponent)
      },
      {
        path: 'profile',
        loadComponent: () => import('./features/admin/profile/profile.component').then((c) => c.ProfileComponent)
      },
      {
        path: 'members',
        loadChildren: () => import('./features/admin/members/members.routes').then((m) => m.MEMBERS_ROUTES)
      },
      {
        path: 'notifications',
        loadChildren: () => import('./features/admin/notifications/notifications.routes').then((m) => m.NOTIFICATIONS_ROUTES)
      },
      {
        path: 'fire-occurrence',
        loadChildren: () => import('./features/admin/fire-occurrence/fire-occurrence.routes').then((m) => m.FIRE_OCCURRENCE_ADMIN_ROUTES)
      }
    ]
  },

  {
    path: 'member',
    component: MemberComponent,
    canActivate: [AuthGuard],
    data: { roles: [eUserRole.MEMBER] },
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/member/dashboard/dashboard.component').then((c) => c.DashboardComponent)
      },
      {
        path: 'profile',
        loadComponent: () => import('./features/member/profile/profile.component').then((c) => c.ProfileComponent)
      },
      {
        path: 'forms',
        loadChildren: () => import('./features/member/fire-occurrence/fire-occurrence.routes').then((m) => m.FIRE_OCCURRENCE_ROUTES)
      },
      {
        path: 'notifications',
        loadChildren: () => import('./features/member/notifications/notifications.routes').then((m) => m.NOTIFICATIONS_MEMBER_ROUTES)
      }
    ]
  },

  {
    path: '',
    component: DynamicLayoutComponent,
    canActivate: [AuthGuard],
    data: { roles: [eUserRole.ADMIN, eUserRole.MEMBER] },
    children: [
      {
        path: 'basic',
        loadChildren: () => import('./features/common/ui-elements/ui-basic/ui-basic.module').then((m) => m.UiBasicModule)
      },
      {
        path: 'forms',
        loadChildren: () => import('./features/common/pages/form-elements/form-elements.module').then((m) => m.FormElementsModule)
      },
      {
        path: 'tables',
        loadChildren: () => import('./features/common/pages/tables/tables.module').then((m) => m.TablesModule)
      },
      {
        path: 'apexchart',
        loadComponent: () => import('./features/common/pages/core-chart/apex-chart/apex-chart.component')
      },
      {
        path: 'sample-page',
        loadComponent: () => import('./features/common/extra/sample-page/sample-page.component')
      }
    ]
  },

  { path: '**', component: Error404Component }
];
