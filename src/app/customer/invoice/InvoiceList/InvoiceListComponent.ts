import { Component, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { NbToastrService } from '@nebular/theme';
import { DomSanitizer } from '@angular/platform-browser';
import { PhotelApiService } from '../../../services/photels-api.service';

import { MoneyFilterComponent } from '../../../branch_management/common/MoneyFilter/money-filter.component';
import { AuthAdminService } from '../../login-admin/auth-admin.service';


@Component({
  selector: 'ngx-invoice-list',
  templateUrl: './invoice-list.component.html',
  styleUrls: ['./invoice-list.component.scss']
})
export class InvoiceListComponent implements OnInit {
  source: LocalDataSource = new LocalDataSource();
  pageSize = 10;
  currentPage = 1;
  totalItems = 0;
  isLoading = false;
  sortField = 'DateCreate';
  sortDirection = 'desc';
  filterParams: any = {};
  selectedInvoice: any = null;

  constructor(
    private api: PhotelApiService,
    private toastrService: NbToastrService,
    private sanitizer: DomSanitizer,
         private authAdmin: AuthAdminService // 👈 Thêm dòng này
  ) {}

  get totalPages(): number {
    return Math.ceil(this.totalItems / this.pageSize);
  }

  get pageList(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  ngOnInit(): void {
   // this.loadTawkTo();
    this.loadInvoices();
    this.source.onChanged().subscribe(change => {
      if (change.action === 'filter') {
        this.filterParams = {};
        change.filter.filters.forEach(filter => {
          if (filter.field === 'invoiceCode') this.filterParams.InvoiceCode = filter.search;
          if (filter.field === 'customerCode') this.filterParams.CustomerCode = filter.search;
          if (filter.field === 'paymentStatus') this.filterParams.PaymentStatus = filter.search;
          if (filter.field === 'totalAmount') {
            const [min, max] = (filter.search || '').split('|').map(Number);
            if (!isNaN(min)) this.filterParams.TotalAmountMin = min;
            if (!isNaN(max)) this.filterParams.TotalAmountMax = max;
          }
        });
        this.currentPage = 1;
        this.loadInvoices();
      }
      if (change.action === 'sort') {
        const sort = change.sort?.[0];
        if (sort) {
          this.sortField = sort.field;
          this.sortDirection = sort.direction === 'desc' ? 'desc' : 'asc';
          this.loadInvoices();
        }
      }
    });
  }
loadInvoices() {
  this.isLoading = true;
  const customerCode = this.authAdmin.getUserData()?.customerCode || null;
console.log("HUUUUUUU",this.authAdmin.getUserData())
  const params: any = {
    page: this.currentPage,
    pageSize: this.pageSize,
    SortBy: this.sortField,
    SortDesc: this.sortDirection === 'desc',
    CustomerCode: customerCode, // ✅ đổi từ BranchCode sang CustomerCode
    ...this.filterParams
  };

  this.api.searchInvoice(params).subscribe({
    next: res => {
      this.totalItems = res?.totalItems || 0;
      this.source.load(res?.data || []);
      this.isLoading = false;
    },
    error: err => {
      this.toastrService.danger('Lỗi tải danh sách hóa đơn!', 'Lỗi');
      console.error(err);
      this.isLoading = false;
    }
  });
}

  onChangePerPage(val: number) { this.pageSize = val; this.currentPage = 1; this.loadInvoices(); }
  onChangePage(val: number) { this.currentPage = val; this.loadInvoices(); }
  prevPage() { if (this.currentPage > 1) { this.currentPage--; this.loadInvoices(); } }
  nextPage() { if (this.currentPage < this.totalPages) { this.currentPage++; this.loadInvoices(); } }

  onSelectInvoice(event: any) {
    this.selectedInvoice = event?.data || null;
  }
openInvoicePage() {
  if (!this.selectedInvoice?.invoiceCode) {
    this.toastrService.warning('Chưa chọn hóa đơn nào!', '⚠️ Thông báo');
    return;
  }

  const invoiceCode = this.selectedInvoice.invoiceCode;
  window.open(`/customer/invoice/invoicedetail/${invoiceCode}`, '_blank');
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
settings = {
  actions: false,
  pager: { display: false },
  columns: {
    invoiceCode: { title: 'Mã hóa đơn', type: 'string' },
    customerCode: { title: 'Mã KH', type: 'string' },
    customerName: { title: 'Tên khách hàng', type: 'string' },
    checkInDate: {
      title: 'Check-in',
      type: 'string',
      valuePrepareFunction: (d: string) => d?.slice(0, 10)
    },
    checkOutDate: {
      title: 'Check-out',
      type: 'string',
      valuePrepareFunction: (d: string) => d?.slice(0, 10)
    },
    totalDays: {
      title: 'Số ngày',
      type: 'number',
      valuePrepareFunction: (_: any, row: any) => {
        const checkIn = new Date(row.checkInDate);
        const checkOut = new Date(row.checkOutDate);
        const diffMs = checkOut.getTime() - checkIn.getTime();
        const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
        return diffDays;
      }
    },
    invoiceDate: {
      title: 'Ngày hóa đơn',
      type: 'string',
      valuePrepareFunction: (d: string) => d?.slice(0, 10)
    },
    totalAmount: {
      title: 'Tổng tiền',
      type: 'number',
      filter: {
        type: 'custom',
        component: MoneyFilterComponent,
        config: { max: 100000000 },
      },
      filterFunction: (cell, search) => {
        const [min, max] = search.split('|').map(Number);
        if (!isNaN(min)) this.filterParams.TotalAmountMin = min;
        else delete this.filterParams.TotalAmountMin;
        if (!isNaN(max)) this.filterParams.TotalAmountMax = max;
        else delete this.filterParams.TotalAmountMax;
        this.currentPage = 1;
        return true;
      },
      valuePrepareFunction: (value: number) => `${value?.toLocaleString('vi-VN')} đ`
    },
    paymentStatus: {
      title: 'Tình trạng thanh toán',
      type: 'html',
      filter: {
        type: 'list',
        config: {
          selectText: 'Tất cả',
          list: [
            { value: 'Chưa thanh toán', title: 'Chưa thanh toán' },
            { value: 'Đã thanh toán', title: 'Đã thanh toán' },
          ]
        }
      },
      valuePrepareFunction: (value: string) => {
        const color = value === 'Đã thanh toán' ? '#4caf50' : '#f44336';
        return this.sanitizer.bypassSecurityTrustHtml(
          `<div style="background:${color};color:white;padding:6px;border-radius:6px;text-align:center;">${value}</div>`
        );
      },
      sanitize: false
    }
  }
};


}
