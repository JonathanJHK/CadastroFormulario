export interface NavigationItem {
  id: string;
  title: string;
  type: 'item' | 'collapse' | 'group';
  translate?: string;
  icon?: string;
  hidden?: boolean;
  url?: string;
  classes?: string;
  exactMatch?: boolean;
  external?: boolean;
  target?: boolean;
  breadcrumbs?: boolean;

  children?: NavigationItem[];
}
export const NavigationItems: NavigationItem[] = [
  {
    id: 'navigation',
    title: 'Navigation',
    type: 'group',
    icon: 'icon-navigation',
    children: [
      {
        id: 'dashboard',
        title: 'Dashboard',
        type: 'item',
        url: '/admin/dashboard',
        icon: 'feather icon-home',
        classes: 'nav-item'
      }
    ]
  },
  {
    id: 'conta',
    title: 'Conta',
    type: 'group',
    icon: 'icon-configurations',
    children: [
      {
        id: 'profile',
        title: 'Meu Perfil',
        type: 'item',
        url: '/admin/profile',
        classes: 'nav-item',
        icon: 'feather icon-user'
      },
      // {
      //   id: 'security',
      //   title: 'Segurança',
      //   type: 'item',
      //   url: '/security',
      //   classes: 'nav-item',
      //   icon: 'feather icon-lock'
      // },
      // {
      //   id: 'config',
      //   title: 'Configurações',
      //   type: 'item',
      //   url: '/config',
      //   classes: 'nav-item',
      //   icon: 'feather icon-settings'
      // }
    ]
  },
  {
    id: 'members',
    title: 'Membros',
    type: 'group',
    icon: 'icon-pages',
    children: [
      {
        id: 'register-member',
        title: 'Registrar Membro',
        type: 'item',
        url: '/admin/members/register',
        classes: 'nav-item',
        icon: 'feather icon-user-plus'
      },
      {
        id: 'approval-member',
        title: 'Aprovação de Membros',
        type: 'item',
        url: '/admin/members/approval',
        classes: 'nav-item',
        icon: 'feather icon-user-check'
      },
      {
        id: 'list-member',
        title: 'Listagem de Membros',
        type: 'item',
        url: '/admin/members/list',
        classes: 'nav-item',
        icon: 'feather icon-users'
      }
    ]
  },
  {
    id: 'general',
    title: 'Geral',
    type: 'group',
    icon: 'icon-general',
    children: [
      {
        id: 'fire-occurrence-list',
        title: 'Listagem de Ocorrências',
        type: 'item',
        url: '/admin/fire-occurrence/list',
        classes: 'nav-item',
        icon: 'feather icon-list'
      }
    ]
  },
  {
    id: 'notifications',
    title: 'Notificações',
    type: 'group',
    icon: 'icon-notification',
    children: [
      {
        id: 'create-notification',
        title: 'Criar Notificação',
        type: 'item',
        url: '/admin/notifications/create',
        classes: 'nav-item',
        icon: 'feather icon-bell'
      },
      {
        id: 'list-notification',
        title: 'Listagem de Notificações',
        type: 'item',
        url: '/admin/notifications/list',
        classes: 'nav-item',
        icon: 'feather icon-list'
      }
    ]
  },
  // {
  //   id: 'ui-element',
  //   title: 'UI ELEMENT',
  //   type: 'group',
  //   icon: 'icon-ui',
  //   children: [
  //     {
  //       id: 'basic',
  //       title: 'Component',
  //       type: 'collapse',
  //       icon: 'feather icon-box',
  //       children: [
  //         {
  //           id: 'button',
  //           title: 'Button',
  //           type: 'item',
  //           url: '/basic/button'
  //         },
  //         {
  //           id: 'badges',
  //           title: 'Badges',
  //           type: 'item',
  //           url: '/basic/badges'
  //         },
  //         {
  //           id: 'breadcrumb-pagination',
  //           title: 'Breadcrumb & Pagination',
  //           type: 'item',
  //           url: '/basic/breadcrumb-paging'
  //         },
  //         {
  //           id: 'collapse',
  //           title: 'Collapse',
  //           type: 'item',
  //           url: '/basic/collapse'
  //         },
  //         {
  //           id: 'tabs-pills',
  //           title: 'Tabs & Pills',
  //           type: 'item',
  //           url: '/basic/tabs-pills'
  //         },
  //         {
  //           id: 'typography',
  //           title: 'Typography',
  //           type: 'item',
  //           url: '/basic/typography'
  //         }
  //       ]
  //     }
  //   ]
  // },
  // {
  //   id: 'forms',
  //   title: 'Forms & Tables',
  //   type: 'group',
  //   icon: 'icon-group',
  //   children: [
  //     {
  //       id: 'forms-element',
  //       title: 'Form Elements',
  //       type: 'item',
  //       url: '/forms/basic',
  //       classes: 'nav-item',
  //       icon: 'feather icon-file-text'
  //     },
  //     {
  //       id: 'tables',
  //       title: 'Tables',
  //       type: 'item',
  //       url: '/tables/bootstrap',
  //       classes: 'nav-item',
  //       icon: 'feather icon-server'
  //     }
  //   ]
  // },
  // {
  //   id: 'chart-maps',
  //   title: 'Chart',
  //   type: 'group',
  //   icon: 'icon-charts',
  //   children: [
  //     {
  //       id: 'apexChart',
  //       title: 'ApexChart',
  //       type: 'item',
  //       url: 'apexchart',
  //       classes: 'nav-item',
  //       icon: 'feather icon-pie-chart'
  //     }
  //   ]
  // },
  // {
  //   id: 'pages',
  //   title: 'Pages',
  //   type: 'group',
  //   icon: 'icon-pages',
  //   children: [
  //     {
  //       id: 'auth',
  //       title: 'Authentication',
  //       type: 'collapse',
  //       icon: 'feather icon-lock',
  //       children: [
  //         {
  //           id: 'signup',
  //           title: 'Sign up',
  //           type: 'item',
  //           url: '/auth/signup',
  //           target: true,
  //           breadcrumbs: false
  //         },
  //         {
  //           id: 'signin',
  //           title: 'Sign in',
  //           type: 'item',
  //           url: '/auth/signin',
  //           target: true,
  //           breadcrumbs: false
  //         }
  //       ]
  //     },
  //     {
  //       id: 'sample-page',
  //       title: 'Sample Page',
  //       type: 'item',
  //       url: '/sample-page',
  //       classes: 'nav-item',
  //       icon: 'feather icon-sidebar'
  //     },
  //     {
  //       id: 'disabled-menu',
  //       title: 'Disabled Menu',
  //       type: 'item',
  //       url: 'javascript:',
  //       classes: 'nav-item disabled',
  //       icon: 'feather icon-power',
  //       external: true
  //     }
  //   ]
  // }
];
