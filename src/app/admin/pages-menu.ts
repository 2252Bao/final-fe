import { NbMenuItem } from "@nebular/theme";

export const MENU_ITEMS: NbMenuItem[] = [
  {
    title: "Tổng quan",
    icon: { icon: "eye", pack: "eva" },
    link: "/admin/dashboard",
  },
  {
    title: "Chi nhánh",
    icon: { icon: "map-outline", pack: "eva" },
    link: "/admin/hotel/hotellist",
    // children: [
    //   {
    //     title: 'Hạng phòng',
    //     link: '/admin/room/roomtype',
    //   },
    //   {
    //     title: 'Danh sách phòng',
    //     link: '/admin/room/roomlist',
    //   },
    //   {
    //     title: 'Đơn xin thêm phòng',
    //     link: '/admin/room/roomapproval',
    //   },
    //   {
    //     title: 'Bảng giá phòng',
    //     link: '/admin/room/roompricing',
    //   },

    // ],
  },
  {
    title: "Phòng",
    icon: { icon: "home-outline", pack: "eva" },
    children: [
      {
        title: "Hạng phòng",
        link: "/admin/room/roomtype",
      },
      {
        title: "Danh sách phòng",
        link: "/admin/room/roomlist",
      },
      {
        title: "Đơn xin thêm phòng",
        link: "/admin/room/roomapproval",
      },
      {
        title: "Bảng giá phòng",
        link: "/admin/room/roompricing",
      },
    ],
  },
  {
    title: "Dịch vụ",
    icon: { icon: "pricetags-outline", pack: "eva" },
    children: [
      {
        title: "Dịch vụ",
        link: "/admin/service/servicelist",
      },
      {
        title: "Hàng hóa",
        link: "/admin/service/goods",
      },
    ],
  },
  {
    title: "Danh sách khách hàng",
    icon: { icon: "people-outline", pack: "eva" },
    link: "/admin/customer/customerlist",
    // children: [
    //   {
    //     title: 'Khách hàng',
    //     link: '/admin/service/servicelist',
    //   },
    //   {
    //     title: 'Lễ tân',
    //     link: '/admin/service/goods',
    //   },

    // ],
  },
  {
    title: "Danh sách nhân viên",
    icon: { icon: "briefcase-outline", pack: "eva" },
    link: "/admin/staff/stafflist",
    // children: [
    //   {
    //     title: 'Khách hàng',
    //     link: '/admin/service/servicelist',
    //   },
    //   {
    //     title: 'Lễ tân',
    //     link: '/admin/service/goods',
    //   },

    // ],
  },
  {
    title: "Quản lý danh mục",
    icon: { icon: "book-open-outline", pack: "eva" },
    children: [
      {
        title: "Danh mục tiện nghi phòng",
        link: "/admin/catagory/amentities",
      },
      {
        title: "Danh mục tiện nghi chi nhánh",
        link: "/admin/catagory/branchamentities",
      },
      {
        title: "Danh mục tài sản",
        link: "/admin/catagory/asset",
      },
      {
        title: "Danh mục khu vực khách sạn",
        link: "/admin/catagory/hotelarea",
      },
      {
        title: "Danh mục đơn vị tính dịch vụ",
        link: "/admin/catagory/serviceunit",
      },
      {
        title: "Danh mục đơn vị tính hàng hóa",
        link: "/admin/catagory/goodsunit",
      },
    ],
  },

  {
    title: "Báo cáo",
    icon: { icon: "pie-chart-outline", pack: "eva" },
    children: [
      {
        title: "Báo cáo tài chính",
        link: "/admin/report/branchrevenue",
      },

      {
        title: "Báo cáo tình trạng phòng",
        link: "/admin/report/booking",
      },
      {
        title: "Báo cáo tình trạng dịch vụ",
        link: "/admin/report/customer",
      },
    ],
  },

  {
    title: "Cài đặt hệ thống",
    icon: { icon: "settings-2-outline", pack: "eva" },
    link: "/admin/hotelpolicy",
    // children: [
    //   {
    //     title: 'Thiết lập thời gian sử dụng phòng',
    //     link: '/admin/service/servicelist',
    //   },
    //   {
    //     title: 'Thiết lập dịch vụ',
    //     link: '/admin/service/servicelist',
    //   },
    //   {
    //     title: 'Cài đặt chung',
    //     link: '/admin/service/goods',
    //   },

    // ],
  },

  {
    title: "Tài khoản cá nhân",
    icon: { icon: "person-outline", pack: "eva" },
    link: "/admin/account/staff",
    // children: [
    //   {
    //     title: 'Khách hàng',
    //     link: '/branch/service/servicelist',
    //   },
    //   {
    //     title: 'Lễ tân',
    //     link: '/branch/service/goods',
    //   },

    // ],
  },
  {
    title: "Danh sách chờ hổ trợ",
    icon: { icon: "message-circle-outline", pack: "eva" },
    link: "/admin/waiting-list",
  },
  {
    title: "AI dự đoán tỉ lệ lấp đầy phòng",
     icon: { icon: "activity-outline", pack: "eva" },
     link: "/admin/national-occupancy",
  },
  {
  title: "Quản lý dữ liệu train",
  icon: { icon: "cloud-upload-outline", pack: "eva" },
  link: "/admin/training-data",
},
{
  title: "Cấu hình chat bot AI",
  icon: { icon: "edit-2-outline", pack: "eva" },
  link: "/admin/address-config",
},
];
