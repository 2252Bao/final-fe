import { Component, Input, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { DomSanitizer } from '@angular/platform-browser';
import { DateRangeFilterComponent } from '../../../common/DateRangeFilter/date-range-filter.component';
import { MoneyFilterComponent } from '../../../common/MoneyFilter/money-filter.component';

@Component({
  selector: 'ngx-customer-invoice-list',
  templateUrl: './customer-invoice-list.component.html',
  styleUrls: ['./customer-invoice-list.component.scss'],
})
export class CustomerInvoiceListComponent implements OnInit {
  @Input() invoices: any[] = [];
  source: LocalDataSource = new LocalDataSource();
  selectedInvoice: any;

  paymentStatusList = [
    { value: 'Chưa thanh toán', title: 'Chưa thanh toán' },
    { value: 'Đã thanh toán tiền phòng', title: 'Đã thanh toán tiền phòng' },
    { value: 'Đã thanh toán toàn bộ', title: 'Đã thanh toán toàn bộ' },
  ];

  paymentMethodList = [
    { value: 'Chuyển khoản', title: 'Chuyển khoản' },
    { value: 'Thanh toán tại quầy', title: 'Thanh toán tại quầy' },
    { value: 'Thẻ tín dụng', title: 'Thẻ tín dụng' },
  ];

  constructor(private sanitizer: DomSanitizer) {}

  ngOnInit(): void {
    if (this.invoices && this.invoices.length > 0) {
      this.source.load(this.invoices);
    }
  }

  settings = {
    actions: false,
    pager: { display: true, perPage: 15 },
    columns: {
      invoiceId: { title: 'Mã hóa đơn', type: 'string' },
      customerId: { title: 'Mã KH', type: 'string' },
      invoiceDate: {
        title: 'Ngày hóa đơn',
        type: 'string',
        filter: {
          type: 'custom',
          component: DateRangeFilterComponent,
        },
        filterFunction: (cell: string, search: string): boolean => {
          if (!search) return true;
          const [fromStr, toStr] = search.split('|');
          const from = new Date(fromStr);
          const to = new Date(toStr);
          const cellDate = new Date(cell);
          return cellDate >= from && cellDate <= to;
        },
      },
      roomCount: { title: 'Số phòng', type: 'number' },
      totalAmount: {
        title: 'Tổng tiền',
        type: 'number',
        filter: {
          type: 'custom',
          component: MoneyFilterComponent,
          config: { max: 100000000 },
        },
        filterFunction: (cell: number, search: string): boolean => {
          if (!search) return true;
          const [minStr, maxStr] = search.split('|');
          const min = parseInt(minStr, 10);
          const max = parseInt(maxStr, 10);
          if (isNaN(min) || isNaN(max)) return true;
          return cell >= min && cell <= max;
        },
        valuePrepareFunction: (value: number) => {
          if (typeof value !== 'number') return '';
          return `${value.toLocaleString('vi-VN')} đ`;
        },
      },
      paymentStatus: {
        title: 'Tình trạng thanh toán',
        type: 'html',
        filter: {
          type: 'list',
          config: {
            selectText: 'Tất cả',
            list: this.paymentStatusList,
          },
        },
        valuePrepareFunction: (value: string) => {
          const color =
            value === 'Chưa thanh toán' ? '#f44336' :
            value === 'Đã thanh toán tiền phòng' ? '#ffc107' : '#4caf50';

          return this.sanitizer.bypassSecurityTrustHtml(
            `<div style="background:${color};color:white;padding:6px;border-radius:6px;text-align:center;">${value}</div>`
          );
        },
        sanitize: false,
      },
      paymentMethod: {
        title: 'Hình thức thanh toán',
        type: 'html',
        filter: {
          type: 'list',
          config: {
            selectText: 'Tất cả',
            list: this.paymentMethodList,
          },
        },
        valuePrepareFunction: (value: string) => {
          const color =
            value === 'Chuyển khoản' ? '#03a9f4' :
            value === 'Thanh toán tại quầy' ? '#9c27b0' : '#ff9800';

          return this.sanitizer.bypassSecurityTrustHtml(
            `<div style="background:${color};color:white;padding:6px;border-radius:6px;text-align:center;">${value}</div>`
          );
        },
        sanitize: false,
      },
    },
  };

  viewInvoice() {
    window.open('http://localhost:4200/branch/invoice/invoicedetail', '_blank');
  }
}
