import { Component, Input, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { DomSanitizer } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { DateRangeFilterComponent } from '../../../common/DateRangeFilter/date-range-filter.component';
import { MoneyFilterComponent } from '../../../common/MoneyFilter/money-filter.component';

@Component({
  selector: 'ngx-customer-booking-list',
  templateUrl: './customer-booking-list.component.html',
  styleUrls: ['./customer-booking-list.component.scss'],
})
export class CustomerBookingListComponent implements OnInit {
  @Input() bookings: any[] = [];
  source: LocalDataSource = new LocalDataSource();
  selectedBooking: any;

  bookingMethods = ['Online', 'Offline'];
  approvalStatusList = ['approved', 'pending', 'rejected'];
  paymentStatusList = ['paid', 'unpaid'];
  usageStatusList = ['Chưa sử dụng', 'Đang sử dụng', 'Đã sử dụng'];

  constructor(private sanitizer: DomSanitizer, private router: Router) {}

  ngOnInit(): void {
    if (this.bookings && this.bookings.length > 0) {
      this.source.load(this.bookings);
    }
  }

  settings = {
    actions: {
      add: false,
      edit: false,
      delete: false,
      position: 'right',
      columnTitle: 'Hành động',
    },
    pager: {
      display: true,
      perPage: 15,
    },
    columns: {
      bookingCode: { title: 'Mã đặt phòng', type: 'string', width: '120px' },
      invoiceCode: {
        title: 'Mã hóa đơn',
        type: 'html',
        width: '120px',
        valuePrepareFunction: (value: string) => `<a href="#">${value}</a>`,
      },
      bookingPerson: {
        title: 'Người đặt phòng',
        type: 'html',
        valuePrepareFunction: (value: string) => `<a href="#">${value}</a>`,
      },
      roomName: {
        title: 'Tên phòng',
        type: 'html',
        valuePrepareFunction: (value: string) => `<a href="#">${value}</a>`,
      },
      roomType: {
        title: 'Hạng phòng',
        type: 'html',
        valuePrepareFunction: (value: string) => `<a href="#">${value}</a>`,
      },
      checkInTime: {
        title: 'Ngày nhận phòng',
        type: 'string',
        filter: { type: 'custom', component: DateRangeFilterComponent },
        filterFunction: (cell: string, search: string) => {
          if (!search) return true;
          const [fromStr, toStr] = search.split('|');
          const from = new Date(fromStr);
          const to = new Date(toStr);
          const cellDate = new Date(cell);
          return cellDate >= from && cellDate <= to;
        },
      },
      checkOutTime: {
        title: 'Ngày trả phòng',
        type: 'string',
        filter: { type: 'custom', component: DateRangeFilterComponent },
        filterFunction: (cell: string, search: string) => {
          if (!search) return true;
          const [fromStr, toStr] = search.split('|');
          const from = new Date(fromStr);
          const to = new Date(toStr);
          const cellDate = new Date(cell);
          return cellDate >= from && cellDate <= to;
        },
      },
      duration: {
        title: 'Số ngày',
        type: 'number',
        valuePrepareFunction: (_: any, row: any) => {
          const checkIn = new Date(row.checkInTime);
          const checkOut = new Date(row.checkOutTime);
          return Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
        },
        filter: true,
        filterFunction: (cell: any, search: string) => {
          return !search || cell.toString().includes(search);
        },
      },
      bookingMethod: {
        title: 'Hình thức đặt',
        type: 'string',
        filter: {
          type: 'list',
          config: {
            selectText: 'Tất cả',
            list: this.bookingMethods.map(value => ({ value, title: value })),
          },
        },
      },
      totalAmount: {
        title: 'Tổng tiền',
        type: 'number',
        filter: { type: 'custom', component: MoneyFilterComponent, config: { max: 100000000 } },
        filterFunction: (cell: number, search: string) => {
          if (!search) return true;
          const [minStr, maxStr] = search.split('|');
          const min = parseInt(minStr, 10);
          const max = parseInt(maxStr, 10);
          if (isNaN(min) || isNaN(max)) return true;
          return cell >= min && cell <= max;
        },
        valuePrepareFunction: (value: number) => value.toLocaleString('vi-VN') + ' đ',
      },
      approvalStatus: {
        title: 'Trạng thái duyệt',
        type: 'html',
        valuePrepareFunction: (value: string) => {
          const color = value === 'approved' ? '#4caf50' :
                        value === 'pending' ? '#ff9800' :
                        value === 'rejected' ? '#f44336' : '#9e9e9e';
          const text = value === 'approved' ? 'Đã duyệt' :
                       value === 'pending' ? 'Chờ duyệt' :
                       value === 'rejected' ? 'Trả về' : value;
          return this.sanitizer.bypassSecurityTrustHtml(`
            <div style="background:${color};color:#fff;padding:6px;border-radius:6px;text-align:center;">${text}</div>
          `);
        },
        filter: {
          type: 'list',
          config: {
            selectText: 'Tất cả',
            list: this.approvalStatusList.map(value => ({
              value,
              title: value === 'approved' ? 'Đã duyệt' : value === 'pending' ? 'Chờ duyệt' : 'Trả về',
            })),
          },
        },
        filterFunction: (cell?: any, search?: string) => cell === search,
      },
      paymentStatus: {
        title: 'Thanh toán',
        type: 'html',
        valuePrepareFunction: (value: string) => {
          const color = value === 'paid' ? '#4caf50' : '#9e9e9e';
          const text = value === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán';
          return this.sanitizer.bypassSecurityTrustHtml(`
            <div style="background:${color};color:#fff;padding:6px;border-radius:6px;text-align:center;">${text}</div>
          `);
        },
        filter: {
          type: 'list',
          config: {
            selectText: 'Tất cả',
            list: [
              { value: 'paid', title: 'Đã thanh toán' },
              { value: 'unpaid', title: 'Chưa thanh toán' },
            ],
          },
        },
        filterFunction: (cell?: any, search?: string) => cell === search,
      },
      usageStatus: {
        title: 'Trạng thái sử dụng',
        type: 'html',
        valuePrepareFunction: (value: string) => {
          const color = value === 'Chưa sử dụng' ? '#9e9e9e' :
                        value === 'Đang sử dụng' ? '#03a9f4' :
                        value === 'Đã sử dụng' ? '#4caf50' : '#607d8b';
          return this.sanitizer.bypassSecurityTrustHtml(`
            <div style="background:${color};color:#fff;padding:6px;border-radius:6px;text-align:center;">${value}</div>
          `);
        },
        filter: {
          type: 'list',
          config: {
            selectText: 'Tất cả',
            list: this.usageStatusList.map(value => ({ value, title: value })),
          },
        },
        filterFunction: (cell?: any, search?: string) => cell === search,
      },
    },
  };

  onSelectBooking(event: any) {
    this.selectedBooking = event.data;
  }

  onCreateBooking() {
    this.router.navigate(['/branch/booking/bookroom']);
  }

  onEditBooking() {
    if (this.selectedBooking) {
      this.router.navigate(['/branch/booking/editbooking']);
    }
  }
}
