// BookingListComponent.ts (rút gọn từ ServiceListComponent chỉ còn search + lọc)
import { Component, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { NbToastrService } from '@nebular/theme';
import { PhotelApiService } from '../../services/photels-api.service';

import { DomSanitizer } from '@angular/platform-browser';
import { Router } from '@angular/router';

import { MoneyFilterComponent } from '../../branch_management/common/MoneyFilter/money-filter.component';
import { AuthAdminService } from '../login-admin/auth-admin.service';

@Component({
  selector: 'ngx-booking-list',
  templateUrl: './booking-list.component.html',
  styleUrls: ['./booking-list.component.scss']
})
export class BookingListComponent implements OnInit {
  source: LocalDataSource = new LocalDataSource();
  pageSize = 10;
  currentPage = 1;
  totalItems = 0;
  isLoading = false;
  sortField = 'DateCreate';
  sortDirection = 'desc';
  filterParams: any = {};

  get totalPages(): number {
    return Math.ceil(this.totalItems / this.pageSize);
  }

  get pageList(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  constructor(
    private api: PhotelApiService,
    private toastrService: NbToastrService,
     private sanitizer: DomSanitizer,
     private router: Router,
     private authAdmin: AuthAdminService // 👈 Thêm dòng này,
   
  ) {}

  ngOnInit(): void {
    //loadTawkTo()
       const customerData = this.authAdmin.getUserData();
    console.log('👤 Dữ liệu khách hàng đã lưu:', customerData);
    this.loadBookings();

    
    this.source.onChanged().subscribe(change => {
      if (change.action === 'filter') {
        this.filterParams = {};
        change.filter.filters.forEach(filter => {
          if (filter.field === 'customerCode') this.filterParams.CustomerCode = filter.search;
          if (filter.field === 'customerName') this.filterParams.CustomerName = filter.search;

          if (filter.field === 'roomCode') this.filterParams.RoomCode = filter.search;
          if (filter.field === 'baseRoomFee') {
            const [min, max] = (filter.search || '').split('|').map(Number);
            if (!isNaN(min)) this.filterParams.MinBaseFee = min;
            if (!isNaN(max)) this.filterParams.MaxBaseFee = max;
          }
          if (filter.field === 'price') {
            const [min, max] = (filter.search || '').split('|').map(Number);
            if (!isNaN(min)) this.filterParams.MinPrice = min;
            if (!isNaN(max)) this.filterParams.MaxPrice = max;
          }
        });
        this.currentPage = 1;
        this.loadBookings();
      }
      if (change.action === 'sort') {
        const sort = change.sort?.[0];
        if (sort) {
          this.sortField = sort.field;
          this.sortDirection = sort.direction === 'desc' ? 'desc' : 'asc';
          this.loadBookings();
        }
      }
    });
  }

 loadBookings() {
  this.isLoading = true;

  // 👇 Lấy mã customer từ auth (nếu bạn login là customer)
  const customerCode = this.authAdmin.getUserData()?.customerCode || null;
console.log("HELLL",this.authAdmin.getUserData())
  const params: any = {
    page: this.currentPage,
    pageSize: this.pageSize,
    SortBy: this.sortField,
    SortDesc: this.sortDirection === 'desc',
    CustomerCode: customerCode,  // ✅ thay BranchCode bằng CustomerCode
    ...this.filterParams         // ✅ filterParams vẫn giữ để support filter nâng cao
  };

  this.api.searchBooking(params).subscribe({
    next: res => {
      this.totalItems = res?.totalItems || 0;
      this.source.load(res?.data || []);
      this.isLoading = false;
    },
    error: err => {
      this.toastrService.danger('Lỗi tải danh sách đặt phòng!', 'Lỗi');
      console.error(err);
      this.isLoading = false;
    }
  });
}

  onChangePerPage(val: number) { this.pageSize = val; this.currentPage = 1; this.loadBookings(); }
  onChangePage(val: number) { this.currentPage = val; this.loadBookings(); }
  prevPage() { if (this.currentPage > 1) { this.currentPage--; this.loadBookings(); } }
  nextPage() { if (this.currentPage < this.totalPages) { this.currentPage++; this.loadBookings(); } }

settings = {
  actions: false,
  pager: { display: false },
  columns: {
    bookingCode: { title: 'Mã đặt phòng', type: 'string' },
    invoiceCode: { title: 'Mã hóa đơn', type: 'string' },
    roomName: {
  title: 'Tên phòng',
  type: 'string',
  filter: true,
  valuePrepareFunction: (_: any, row: any) => row?.roomInfo?.roomName || '',
},
    customerCode: { title: 'Mã khách hàng', type: 'string', filter: true },
    customerName: {
  title: 'Tên khách hàng',
  type: 'string',
  filter: true
},
 branchName: {
    title: 'Chi nhánh',
    type: 'string',
    filter: true
  },
   // roomCode: { title: 'Mã phòng', type: 'string', filter: true },
    baseRoomFee: {
      title: 'Giá phòng',
      type: 'number',
      filter: {
        type: 'custom',
        component: MoneyFilterComponent,
        config: { max: 10000000 },
      },
      filterFunction: (cell, search) => {
        const [min, max] = search.split('|').map(Number);
        if (!isNaN(min)) this.filterParams.MinBaseFee = min;
        else delete this.filterParams.MinBaseFee;
        if (!isNaN(max)) this.filterParams.MaxBaseFee = max;
        else delete this.filterParams.MaxBaseFee;
        this.currentPage = 1;
        return true;
      },
      valuePrepareFunction: (value: number) => `${value?.toLocaleString('vi-VN')} đ`
    },
    price: {
      title: 'Tổng tiền',
      type: 'number',
      filter: {
        type: 'custom',
        component: MoneyFilterComponent,
        config: { max: 10000000 },
      },
      filterFunction: (cell, search) => {
        const [min, max] = search.split('|').map(Number);
        if (!isNaN(min)) this.filterParams.MinPrice = min;
        else delete this.filterParams.MinPrice;
        if (!isNaN(max)) this.filterParams.MaxPrice = max;
        else delete this.filterParams.MaxPrice;
        this.currentPage = 1;
        return true;
      },
      valuePrepareFunction: (value: number) => `${value?.toLocaleString('vi-VN')} đ`
    },
    numRentDays: { title: 'Số ngày', type: 'number' },
    checkInDate: {
      title: 'Ngày nhận phòng',
      type: 'string',
      valuePrepareFunction: (d: string) => new Date(d).toLocaleDateString('vi-VN'),
    },
    checkOutDate: {
      title: 'Ngày trả phòng',
      type: 'string',
      valuePrepareFunction: (d: string) => new Date(d).toLocaleDateString('vi-VN'),
    },
    bookingStatus: {
      title: 'Trạng thái sử dụng',
      type: 'html',
      filter: {
        type: 'list',
        config: {
          selectText: 'Tất cả',
          list: [
            { value: 'Chưa sử dụng', title: 'Chưa sử dụng' },
            { value: 'Đã sử dụng', title: 'Đã sử dụng' },
            { value: 'Đã huỷ', title: 'Đã huỷ' },
          ],
        },
      },
      valuePrepareFunction: (value: string) => {
        const color =
          value === 'Chưa sử dụng' ? '#4caf50' :
          value === 'Đã sử dụng' ? '#03a9f4' :
          value === 'Đã huỷ' ? '#f44336' : '#9e9e9e';

        return this.sanitizer.bypassSecurityTrustHtml(
          `<div style="background:${color};color:white;padding:6px;border-radius:6px;text-align:center;">${value}</div>`
        );
      },
      sanitize: false,
    }
  }
};
selectedBooking: any = null;

onSelectBooking(event: any) {
  this.selectedBooking = event?.data || null;
}

onCreateBooking() {
  this.router.navigate(['/customer/booking/bookroom']);
}
onViewBranch() {
  if (!this.selectedBooking?.branchCode) {
    this.toastrService.warning('Không tìm thấy chi nhánh của đặt phòng này.', 'Thiếu dữ liệu');
    return;
  }

  const branchCode = this.selectedBooking.branchCode;
  this.router.navigate(['/customer/branch-detail', branchCode]); // 👈 dẫn đến branch detail
}

onEditBooking() {
  console.log("HELLLLO")
  if (!this.selectedBooking) {
    this.toastrService.warning('Vui lòng chọn một đặt phòng để chỉnh sửa!', 'Chưa chọn');
    return;
  }
console.log("HELLLLO")
  const bookingId = this.selectedBooking.bookingCode;
  this.router.navigate(['/customer/booking/editbooking', bookingId]);
}
loadTawkTo(): void {
  const widgetId = 'tawk-script';

  // ❌ Gỡ script cũ nếu có
  const oldScript = document.getElementById(widgetId);
  if (oldScript) oldScript.remove();
  delete (window as any).Tawk_API;

  const Tawk_LoadStart = new Date();
  const tawkGlobal = window as any;
  tawkGlobal.Tawk_API = tawkGlobal.Tawk_API || {};
  tawkGlobal.Tawk_LoadStart = Tawk_LoadStart;

  const script = document.createElement('script');
  script.id = widgetId;
  script.async = true;
  script.src = 'https://embed.tawk.to/6778f72faf5bfec1dbe6715e/1igo8b4ni';
  script.charset = 'UTF-8';
  script.setAttribute('crossorigin', '*');

  script.onload = () => {
    console.log('✅ Tawk script loaded');

    // Poll liên tục để đợi widget load hoàn toàn
    const pollInterval = setInterval(() => {
      const tawk = (window as any).Tawk_API;
      if (tawk?.sendMessage && typeof tawk?.addTags === 'function') {
        clearInterval(pollInterval);

    

        try {
          tawk.addTags(['Photel-Auto']);
       
          console.log('📨 Auto message sent to Tawk.to');
        } catch (err) {
          console.error('❌ Lỗi khi gửi message:', err);
        }
      }
    }, 300); // check mỗi 300ms
  };

  const firstScript = document.getElementsByTagName('script')[0];
  firstScript?.parentNode?.insertBefore(script, firstScript);
}

}
