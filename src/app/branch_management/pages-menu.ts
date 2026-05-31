// src/app/pages/pages-menu.ts
import { NbMenuItem } from '@nebular/theme';

export function getMenuItems(): NbMenuItem[] {
  // 👇 Lấy dữ liệu user từ localStorage qua key 'admin_token'
  const rawData = localStorage.getItem('admin_token');
  const user = rawData ? JSON.parse(rawData) : null;
  const position = user?.position;

  const commonItems: NbMenuItem[] = [
    {
      title: 'Tổng quan',
      icon: { icon: 'eye', pack: 'eva' },
      link: '/branch/dashboard',
    },
    
  ];

  const bookingItems: NbMenuItem[] = [
    {
      title: 'Đơn đặt phòng',
      icon: { icon: 'clipboard-outline', pack: 'eva' },
      link: '/branch/booking/booklist',
    },
    {
      title: 'Danh sách phòng',
      icon: { icon: 'home-outline', pack: 'eva' },
      link: '/branch/room/roommangement',
    },
  //    {
  //   title: "Danh sách chờ hổ trợ",
  //   icon: { icon: "message-circle-outline", pack: "eva" },
  //   link: "/branch/waiting-list",
  // },
  ];

  const receptionistItems: NbMenuItem[] = [
    {
      title: 'Chi tiết về chi nhánh',
      icon: { icon: 'file-text-outline', pack: 'eva' },
      link: '/branch/detail',
    },
    {
      title: 'Hóa đơn',
      icon: { icon: 'file-text-outline', pack: 'eva' },
      link: '/branch/invoice/invoicelist',
    },
    {
      title: 'Danh sách khách hàng',
      icon: { icon: 'people-outline', pack: 'eva' },
      link: '/branch/customer/customerlist',
    },
  ];

  const managerOnlyItems: NbMenuItem[] = [
    {
      title: 'Dịch vụ của chi nhánh',
      icon: { icon: 'pricetags-outline', pack: 'eva' },
      children: [
        {
          title: 'Dịch vụ',
          link: '/branch/service/servicelist',
        },
        {
          title: 'Hàng hóa',
          link: '/branch/service/goods',
        },
      ],
    },
    {
      title: 'Danh sách nhân viên',
      icon: { icon: 'briefcase-outline', pack: 'eva' },
      link: '/branch/staff/stafflist',
    },
    {
      title: 'Báo cáo',
      icon: { icon: 'pie-chart-outline', pack: 'eva' },
      children: [
        {
          title: 'Báo cáo tài chính',
          link: '/branch/report/branchrevenue',
        },
        {
          title: 'Báo cáo tình trạng phòng',
          link: '/branch/report/booking',
        },
        {
          title: 'Báo cáo tình trạng dịch vụ',
          link: '/branch/report/customer',
        },
      ],
    },
  ];

  const personalItem: NbMenuItem = {
    title: 'Tài khoản cá nhân',
    icon: { icon: 'person-outline', pack: 'eva' },
    link: '/branch/account/staff',
  };

  if (position === 'Lễ tân') {
    return [
      ...commonItems,
      ...bookingItems,
      ...receptionistItems,
      personalItem,
    ];
  }

  // Default: full quyền
  return [
    ...commonItems,
    ...bookingItems,
    ...receptionistItems,
    ...managerOnlyItems,
    personalItem,
  ];
}