import { NbMenuItem } from '@nebular/theme';

export const MENU_ITEMS: NbMenuItem[] = [
  {
    title: 'E-commerce',
    icon: 'shopping-cart-outline',
    link: '/components/dashboard',
    home: true,
  },
  {
    title: 'IoT Dashboard',
    icon: 'home-outline',
    link: '/components/iot-dashboard',
  },
  {
    title: 'FEATURES',
    group: true,
  },
  {
    title: 'Layout',
    icon: 'layout-outline',
    children: [
      {
        title: 'Stepper',
        link: '/components/layout/stepper',
      },
      {
        title: 'List',
        link: '/components/layout/list',
      },
      {
        title: 'Infinite List',
        link: '/components/layout/infinite-list',
      },
      {
        title: 'Accordion',
        link: '/components/layout/accordion',
      },
      {
        title: 'Tabs',
        pathMatch: 'prefix',
        link: '/components/layout/tabs',
      },
    ],
  },
  {
    title: 'Forms',
    icon: 'edit-2-outline',
    children: [
      {
        title: 'Form Inputs',
        link: '/components/forms/inputs',
      },
      {
        title: 'Form Layouts',
        link: '/components/forms/layouts',
      },
      {
        title: 'Buttons',
        link: '/components/forms/buttons',
      },
      {
        title: 'Datepicker',
        link: '/components/forms/datepicker',
      },
    ],
  },
  {
    title: 'UI Features',
    icon: 'keypad-outline',
    link: '/components/ui-features',
    children: [
      {
        title: 'Grid',
        link: '/components/ui-features/grid',
      },
      {
        title: 'Icons',
        link: '/components/ui-features/icons',
      },
      {
        title: 'Typography',
        link: '/components/ui-features/typography',
      },
      {
        title: 'Animated Searches',
        link: '/components/ui-features/search-fields',
      },
    ],
  },
  {
    title: 'Modal & Overlays',
    icon: 'browser-outline',
    children: [
      {
        title: 'Dialog',
        link: '/components/modal-overlays/dialog',
      },
      {
        title: 'Window',
        link: '/components/modal-overlays/window',
      },
      {
        title: 'Popover',
        link: '/components/modal-overlays/popover',
      },
      {
        title: 'Toastr',
        link: '/components/modal-overlays/toastr',
      },
      {
        title: 'Tooltip',
        link: '/components/modal-overlays/tooltip',
      },
    ],
  },
  {
    title: 'Extra Components',
    icon: 'message-circle-outline',
    children: [
      {
        title: 'Calendar',
        link: '/components/extra-components/calendar',
      },
      {
        title: 'Progress Bar',
        link: '/components/extra-components/progress-bar',
      },
      {
        title: 'Spinner',
        link: '/components/extra-components/spinner',
      },
      {
        title: 'Alert',
        link: '/components/extra-components/alert',
      },
      {
        title: 'Calendar Kit',
        link: '/components/extra-components/calendar-kit',
      },
      {
        title: 'Chat',
        link: '/components/extra-components/chat',
      },
    ],
  },
  {
    title: 'Maps',
    icon: 'map-outline',
    children: [
      {
        title: 'Google Maps',
        link: '/components/maps/gmaps',
      },
      {
        title: 'Leaflet Maps',
        link: '/components/maps/leaflet',
      },
      {
        title: 'Bubble Maps',
        link: '/components/maps/bubble',
      },
      {
        title: 'Search Maps',
        link: '/components/maps/searchmap',
      },
    ],
  },
  {
    title: 'Charts',
    icon: 'pie-chart-outline',
    children: [
      {
        title: 'Echarts',
        link: '/components/charts/echarts',
      },
      {
        title: 'Charts.js',
        link: '/components/charts/chartjs',
      },
      {
        title: 'D3',
        link: '/components/charts/d3',
      },
    ],
  },
  {
    title: 'Editors',
    icon: 'text-outline',
    children: [
      {
        title: 'TinyMCE',
        link: '/components/editors/tinymce',
      },
      {
        title: 'CKEditor',
        link: '/components/editors/ckeditor',
      },
    ],
  },
  {
    title: 'Tables & Data',
    icon: 'grid-outline',
    children: [
      {
        title: 'Smart Table',
        link: '/components/tables/smart-table',
      },
      {
        title: 'Tree Grid',
        link: '/components/tables/tree-grid',
      },
    ],
  },
  {
    title: 'Miscellaneous',
    icon: 'shuffle-2-outline',
    children: [
      {
        title: '404',
        link: '/components/miscellaneous/404',
      },
    ],
  },
  {
    title: 'Auth',
    icon: 'lock-outline',
    children: [
      {
        title: 'Login',
        link: '/auth/login',
      },
      {
        title: 'Register',
        link: '/auth/register',
      },
      {
        title: 'Request Password',
        link: '/auth/request-password',
      },
      {
        title: 'Reset Password',
        link: '/auth/reset-password',
      },
    ],
  },
];
