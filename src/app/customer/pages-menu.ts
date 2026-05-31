// src/app/pages/pages-menu.ts
import { NbMenuItem } from '@nebular/theme';

export function getMenuItems(role: string): NbMenuItem[] {
  const commonItems: NbMenuItem[] = [
    // {
    //   title: 'Tổng quan',
    //   icon: { icon: 'eye', pack: 'eva' },
    //   link: '/customer/dashboard',
    // },
  ];

  const staffItems: NbMenuItem[] = [
    {
      title: 'Đơn đặt phòng',
      icon: { icon: 'clipboard-outline', pack: 'eva' },
      link: '/customer/booking/booklist',
    },
    // {
    //   title: 'Danh sách phòng',
    //   icon: { icon: 'home-outline', pack: 'eva' },
    //   link: '/customer/room/roommangement',
    // },
  ];

  const managerItems: NbMenuItem[] = [
    // {
    //   title: 'Chi tiết về chi nhánh',
    //   icon: { icon: 'file-text-outline', pack: 'eva' },
    //   link: '/customer/detail',
    // },
    {
      title: 'Hóa đơn',
      icon: { icon: 'file-text-outline', pack: 'eva' },
      link: '/customer/invoice/invoicelist',
    },
    {
  title: 'AI Chat',
  icon: { icon: 'message-circle-outline', pack: 'eva' },
  link: '/customer/chat',
},
    // {
    //   title: 'Thông tin checkin mặt định',
    //   icon: { icon: 'file-text-outline', pack: 'eva' },
    //   link: '/customer/face',
    // },
    // {
    //   title: 'Danh sách khách hàng',
    //   icon: { icon: 'people-outline', pack: 'eva' },
    //   link: '/customer/customer/customerlist',
    // },
    // {
    //   title: 'Danh sách nhân viên',
    //   icon: { icon: 'briefcase-outline', pack: 'eva' },
    //   link: '/customer/staff/stafflist',
    // },
    // {
    //   title: 'Báo cáo',
    //   icon: { icon: 'pie-chart-outline', pack: 'eva' },
    //   children: [
    //     {
    //       title: 'Báo cáo tài chính',
    //       link: '/customer/report/customerrevenue',
    //     },
    //     {
    //       title: 'Báo cáo tình trạng phòng',
    //       link: '/customer/report/booking',
    //     },
    //     {
    //       title: 'Báo cáo tình trạng dịch vụ',
    //       link: '/customer/report/customer',
    //     },
    //   ],
    // },
  ];

  const personalItem: NbMenuItem = {
    title: 'Tài khoản cá nhân',
    icon: { icon: 'person-outline', pack: 'eva' },
    link: '/customer/account/staff',
  };

  if (role === 'manager') {
    return [...commonItems, ...staffItems, ...managerItems, personalItem];
  } else if (role === 'staff') {
    return [...commonItems, ...staffItems, personalItem];
  }

  return [...commonItems]; // fallback nếu không rõ role
}