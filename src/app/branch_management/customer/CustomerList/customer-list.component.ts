import { ChangeDetectorRef, Component, Input, Optional } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { LocalDataSource } from 'ng2-smart-table';
import { NbDialogRef, NbDialogService, NbToastrService } from '@nebular/theme';
import { ConfirmDialogComponent } from '../../common/Confirm-Dialog-Component/confirm-dialog.component';
import { SmartTableDatepickerComponent } from '../../common/DateTimeTable/smart-table-datepicker.component';
import { SmartTableDatepickerRenderComponent } from '../../common/DateTimeTable/smart-table-datepicker-render.component';
import { DateRangeFilterComponent } from '../../common/DateRangeFilter/date-range-filter.component';
import { Router } from '@angular/router';
import { MoneyFilterComponent } from '../../common/MoneyFilter/money-filter.component';
import { Customer, PhotelApiService } from '../../../services/photels-api.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'ngx-customer-list',
  templateUrl: './customer-list.component.html',
  styleUrls: ['./customer-list.component.scss'],
})
export class CustomerListComponent {
  source: LocalDataSource = new LocalDataSource();
  selectedCustomer: any;

  constructor(
    private cdr: ChangeDetectorRef,
    private router: Router,
    private sanitizer: DomSanitizer,
    private dialogService: NbDialogService,
    private toastrService: NbToastrService,
    private apiService: PhotelApiService,
 @Optional() protected dialogRef?: NbDialogRef<CustomerListComponent>
    
  ) {
    const fakeData = Array.from({ length: 20 }, (_, i) => {
      const dob = new Date();
      dob.setFullYear(dob.getFullYear() - 20 - (i % 10));
      return {
        customerId: `KH${(i + 1).toString().padStart(4, '0')}`,
        name: `Khách ${i + 1}`,
        phone: `090${i.toString().padStart(7, '0')}`,
        email: `khach${i + 1}@mail.com`,
        identityNumber: `0${Math.floor(100000000 + Math.random() * 900000000)}`,
        address: `Địa chỉ ${i + 1}`,
        dob: dob.toISOString().slice(0, 10),
        gender: i % 2 === 0 ? 'Nam' : 'Nữ',
        totalBookings: Math.floor(Math.random() * 20),
        totalInvoices: Math.floor(Math.random() * 15),
        totalAmount: Math.floor(Math.random() * 20000000),
        status: i % 3 === 0 ? 'Hoạt động' : 'Ngưng hoạt động',
        accountStatus:
          i % 3 === 0
            ? 'Đã đổi '
            : i % 3 === 1
            ? 'Chưa đổi'
            : 'Chưa tạo tài khoản',
      };
    });

    this.source.load(fakeData).then(() => {
      this.source.getAll().then(data => {
        const firstRow = data[0];
        if (firstRow) {
          this.selectedCustomer = firstRow;
        }
      });
    });
  }
onConfirmSelect() {
  if (this.dialogRef && this.selectedCustomer) {
    this.dialogRef.close(this.selectedCustomer);
  }
}

  @Input() mode: string = ''; // <-- để nhận 'select'
loadCustomers() {
  this.isLoading = true;
  const params: any = { page: this.currentPage, pageSize: this.pageSize, ...this.filterParams };
  if (this.sortField) { params.SortBy = this.sortField; params.SortDesc = this.sortDirection === 'desc'; }

  this.apiService.searchCustomer(params).subscribe({
    next: res => {
      const data = res?.data?.map(item => ({
        customerId: item.customerCode,
        customerName: item.customerName,
        phoneNumber: item.phoneNumber,
        email: item.email,
        identityNumber: item.identityNumber,
        address: item.address,
        dob: item.dateOfBirth,
        gender: item.gender,  // 'M' hoặc 'F'
        totalBookings: item.totalBooking,
        totalInvoices: item.totalInvoice,
        totalAmount: item.totalSpent,
        active: item.active === true,  // boolean
        accountStatus: item.accountStatus,
      })) || [];
      this.totalItems = res?.totalItems || data.length;
      this.source.load(data);
      this.isLoading = false;
    },
    error: err => {
      this.toastrService.danger('Lỗi tải dữ liệu!', 'Thất bại');
      console.error(err);
      this.isLoading = false;
    }
  });
}

listAdd: any[] = [];
listEdit: any[] = [];

onCreateConfirm(event: any) {
  const newData = event.newData;
  if (!newData.customerName || !newData.phoneNumber) {
    this.toastrService.warning('Vui lòng nhập tên và số điện thoại!', 'Thông báo');
    event.confirm.reject();
    return;
  }
 

  const now = new Date();
  let dob = undefined;
  if (newData.dateOfBirth) {
    dob = typeof newData.dateOfBirth === 'string' 
      ? new Date(newData.dateOfBirth) 
      : newData.dateOfBirth;  // Nếu đã là Date thì giữ nguyên
  }

  const customer: Customer = {
    customerCode: `KH${now.getTime()}`,
    customerName: newData.customerName,
    phoneNumber: newData.phoneNumber,
    email: newData.email || '',
    password: '',
    gender: newData.gender,
    dateOfBirth: dob ? dob.toISOString() : undefined,  // Lưu ISO chuẩn
    address: newData.address || '',
    customerRank: newData.customerRank || '',
    totalBooking: 0,
    totalInvoice: 0,
    totalSpent: 0,
    accountStatus: 'Chưa tạo tài khoản',
    changePassword: false,
    active: newData.active === true,
    createUserCode: 'admin',
    modifyUserCode: 'admin',
    dateCreate: now,
    dateModify: now,
    nationality: newData.nationality || '',
    note: newData.note || '',
    reason: newData.reason || '',
    changeDetail: newData.changeDetail || ''
  };

  this.listAdd.push(customer);
  event.confirm.resolve(customer);
}


  ngOnInit() {
  this.loadCustomers();
  this.source.onChanged().subscribe(change => {
    if (change.action === 'filter') {
      const filter = change.filter.filters.reduce((acc, curr) => { acc[curr.field] = curr.search; return acc; }, {});
      this.filterParams = filter; this.currentPage = 1; this.loadCustomers();
    }
    if (change.action === 'sort') {
      const sort = change.sort?.[0];
      if (sort) { this.sortField = sort.field; this.sortDirection = sort.direction === 'desc' ? 'desc' : 'asc'; this.loadCustomers(); }
    }
  });
}

  get totalPages(): number { return Math.ceil(this.totalItems / this.pageSize); }
get pageList(): number[] { return Array.from({ length: this.totalPages }, (_, i) => i + 1); }
isLoading = false;
pageSize = 10;
currentPage = 1;
totalItems = 0;
filterParams: any = {};
sortField = '';
sortDirection = '';
  settings = {
    
   actions: { add: true, edit: true, delete: false, position: 'right', columnTitle: 'Hành động' },
   add: { addButtonContent: '<i class="nb-plus"></i>', createButtonContent: '<i class="nb-checkmark"></i>', cancelButtonContent: '<i class="nb-close"></i>', confirmCreate: true },
    edit: { editButtonContent: '<i class="nb-edit"></i>', saveButtonContent: '<i class="nb-checkmark"></i>', cancelButtonContent: '<i class="nb-close"></i>', confirmSave: true }, 
    pager: {
      display: true,
      perPage: 15,
    },
    columns: {
      customerId: { title: 'Mã KH', type: 'string', editable: false, addable: false, width: '250px' },
     customerName: { title: 'Tên khách hàng*', type: 'string' },
  phoneNumber: { title: 'Số điện thoại*', type: 'string' },
      email: { title: 'Email*', type: 'string' },
      // identityNumber: {
      //   title: 'Căn cước công dân',
      //   type: 'string',
      //   width: '250px',
      // },
      address: { title: 'Địa chỉ', type: 'string' },
      // dob: {
      //   title: 'Ngày sinh',
      //   type: 'custom',
      //   width: '550px',
      //   renderComponent: SmartTableDatepickerRenderComponent,
      //   editor: {
      //     type: 'custom',
      //     component: SmartTableDatepickerComponent,
      //   },
      //   filter: {
      //     type: 'custom',
      //     component: DateRangeFilterComponent,
      //   },
      //   filterFunction(cell: string, search: string): boolean {
      //     if (!search) return true;
      //     const [fromStr, toStr] = search.split('|');
      //     const from = new Date(fromStr);
      //     const to = new Date(toStr);
      //     const cellDate = new Date(cell);
      //     return cellDate >= from && cellDate <= to;
      //   },
      //   editable: true,
      //   addable: true,
      // },
     gender: {
  title: 'Giới tính',
  type: 'html',
  width: '250px',
  editor: {
    type: 'list',
    config: {
      selectText: 'Chọn giới tính',
      list: [
        { value: 'M', title: 'Nam' },
        { value: 'F', title: 'Nữ' }
      ],
    },
  },
  valuePrepareFunction: (value: string) => {
    let displayText = '';
    if (value === 'M') displayText = 'Nam';
    else if (value === 'F') displayText = 'Nữ';
    else displayText = value || '';
    return `<span>${displayText}</span>`;
  },
  sanitize: false,
},

      totalBookings: {
        title: 'Số lượt đặt',
        type: 'number',
        editable: false,
        addable: false,
        width: '150px',
      },
      totalInvoices: {
        title: 'Số hóa đơn',
        type: 'number',
        editable: false,
        addable: false,
        width: '150px',
      },
      totalAmount: {
        width: '350px',
        title: 'Tổng tiền',
        type: 'number',
        editable: false,
        addable: false,
        filter: {
          type: 'custom',
          component: MoneyFilterComponent,
          config: {
            max: 100000000,
          },
        },
        filterFunction: (cell: number, search: string): boolean => {
          if (!search) return true;
          const [minStr, maxStr] = search.split('|');
          const min = parseInt(minStr, 10);
          const max = parseInt(maxStr, 10);
          if (isNaN(min) || isNaN(max)) return true;
          return cell >= min && cell <= max;
        },
        valuePrepareFunction: value => `${value.toLocaleString()} đ`,
      },
      active: {
  title: 'Trạng thái hoạt động',
  type: 'html',
  width: '250px',
   addable: false,
  editor: {
    type: 'list',
    config: {
      selectText: 'Chọn trạng thái',
      list: [
        { value: true, title: 'Hoạt động' },
        { value: false, title: 'Ngưng hoạt động' }
      ],
    },
  },
  valuePrepareFunction: (value: boolean) => {
    const color = value ? '#4caf50' : '#f44336';
    const text = value ? 'Hoạt động' : 'Ngưng hoạt động';
    return this.sanitizer.bypassSecurityTrustHtml(
      `<div style="background:${color};color:#fff;padding:6px;border-radius:6px;text-align:center;">${text}</div>`
    );
  },
  sanitize: false,
},

      // accountStatus: {
      //   title: 'Tình trạng đổi mật khẩu ',
      //   type: 'html',
      //   width: '1000px',
      //   editable: false,
      //   addable: false,
      //   filter: {
      //     type: 'list',
      //     config: {
      //       selectText: 'Tất cả',
      //       list: [
      //         { value: 'Đã đổi ', title: 'Đã đổi ' },
      //         { value: 'Chưa đổi', title: 'Chưa đổi' },
      //         { value: 'Chưa tạo tài khoản', title: 'Chưa tạo tài khoản' },
      //       ],
      //     },
      //   },
      //   valuePrepareFunction: (value: string) => {
      //     let color = '#9e9e9e';
      //     if (value === 'Đã đổi ') color = '#03a9f4';
      //     else if (value === 'Chưa đổi') color = '#ffc107';
      //     else if (value === 'Chưa tạo tài khoản') color = '#e91e63';

      //     return this.sanitizer.bypassSecurityTrustHtml(
      //       `<div style="background:${color};color:#fff;padding:6px;border-radius:6px;text-align:center;">${value}</div>`
      //     );
      //   },
      //   sanitize: false,
      // },
    },
  };

  onRowSelect(event: any) {
    this.selectedCustomer = event.data;
    console.log(!this.selectedCustomer || this.selectedCustomer?.accountStatus !== 'Chưa tạo tài khoản' ? true : null)
    setTimeout(() => {
      this.cdr.detectChanges();
  }, 500); // delay 0.5s
}
onSaveConfirm(event: any) {
  const now = new Date();
  let dob = undefined;

  if (event.newData.dateOfBirth) {
    dob = typeof event.newData.dateOfBirth === 'string'
      ? new Date(event.newData.dateOfBirth)
      : event.newData.dateOfBirth;
  } else if (event.data.dateOfBirth) {
    dob = typeof event.data.dateOfBirth === 'string'
      ? new Date(event.data.dateOfBirth)
      : event.data.dateOfBirth;
  }

   const updatedCustomer: Customer = {
    customerCode: event.data.customerId, // Giữ mã KH cũ
    customerName: event.newData.customerName || event.data.customerName,
    phoneNumber: event.newData.phoneNumber || event.data.phoneNumber,
    email: event.newData.email || event.data.email || '',
    password: event.newData.password || event.data.password || '',
    gender: event.newData.gender || event.data.gender,
    dateOfBirth: dob ? dob.toISOString() : undefined,
    address: event.newData.address || event.data.address || '',
    customerRank: event.newData.customerRank || event.data.customerRank || '',
    totalBooking: event.data.totalBooking ?? 0, // Cập nhật số booking giữ nguyên
    totalInvoice: event.data.totalInvoice ?? 0,
    totalSpent: event.data.totalSpent ?? 0,
    accountStatus: event.data.accountStatus || 'Chưa tạo tài khoản',
    changePassword: event.data.changePassword ?? false,
    active: (event.newData.active !== undefined && event.newData.active !== null)
            ? (event.newData.active === true || event.newData.active === 'true')
            : (event.data.active === true || event.data.active === 'true'),
    createUserCode: event.data.createUserCode || 'admin',
    modifyUserCode: 'admin', // Luôn set là admin (giống create)
    dateCreate: event.data.dateCreate || now, // Giữ nguyên create
    dateModify: now, // Update modify
    nationality: event.newData.nationality || event.data.nationality || '',
    note: event.newData.note || event.data.note || '',
    reason: event.newData.reason || event.data.reason || '',
    changeDetail: event.newData.changeDetail || event.data.changeDetail || '',
    // 🔥 Bổ sung luôn status nếu cần (nếu trong fake data có)
  

  };

  const index = this.listAdd.findIndex(c => c.customerCode === updatedCustomer.customerCode);
  if (index !== -1) {
    this.listAdd[index] = updatedCustomer;
  } else {
    this.listEdit.push(updatedCustomer);
  }

  event.confirm.resolve(updatedCustomer);
}






async saveCustomers() {
  const confirm = await Swal.fire({
    title: 'Xác nhận',
    text: `Lưu danh sách khách hàng mới và chỉnh sửa?`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Lưu',
    cancelButtonText: 'Hủy'
  });
  if (!confirm.isConfirmed) return;

  const createCalls = this.listAdd.map(c => this.apiService.createCustomer(c).toPromise());
  const updateCalls = this.listEdit.map(c => this.apiService.updateCustomer(c.customerCode, c).toPromise());

  Promise.all([...createCalls, ...updateCalls])
    .then(() => {
      this.toastrService.success('Lưu dữ liệu thành công!', 'Thành công');
      this.listAdd = []; this.listEdit = [];
      this.loadCustomers(); // Refresh dữ liệu
    })
    .catch(err => {
      console.error(err);
      this.toastrService.danger('Lỗi lưu dữ liệu!', 'Thất bại');
    });
}

  // async onCreateConfirm(event: any) {
  //   const newData = event.newData;
  //   const requiredFields = ['name', 'phone', 'email', 'gender'];
  //   let hasError = false;

  //   requiredFields.forEach(field => {
  //     const input = document.querySelector(`input[ng-reflect-name="${field}"]`) as HTMLElement;
  //     if (!newData[field]) {
  //       hasError = true;
  //       input?.classList.add('border-danger');
  //     } else {
  //       input?.classList.remove('border-danger');
  //     }
  //   });

  //   if (hasError) {
  //     event.confirm.reject();
  //     return;
  //   }

  //   const dialogRef = this.dialogService.open(ConfirmDialogComponent, {
  //     context: {
  //       title: 'Xác nhận tạo khách hàng',
  //       message: 'Bạn có chắc chắn muốn thêm khách hàng mới này không?',
  //       mode: 'default',
  //     },
  //   });

  //   dialogRef.onClose.subscribe((result) => {
  //     if (!result?.confirmed) {
  //       event.confirm.reject();
  //       return;
  //     }

  //     let dob: Date;
  //     if (typeof newData.dob === 'string') {
  //       const [y, m, d] = newData.dob.split('-').map(Number);
  //       dob = new Date(y, m - 1, d);
  //     } else {
  //       dob = new Date();
  //       dob.setFullYear(dob.getFullYear() - 20);
  //     }

  //     newData.customerId = `KH${Math.floor(Math.random() * 9000 + 1000)}`;
  //     newData.identityNumber = `0${Math.floor(100000000 + Math.random() * 900000000)}`;
  //     newData.totalBookings = 0;
  //     newData.totalInvoices = 0;
  //     newData.totalAmount = 0;
  //     newData.status = 'Hoạt động';
  //     newData.accountStatus = 'Chưa tạo tài khoản';

  //     const y = dob.getFullYear();
  //     const m = (dob.getMonth() + 1).toString().padStart(2, '0');
  //     const d = dob.getDate().toString().padStart(2, '0');
  //     newData.dob = `${y}-${m}-${d}`;

  //     event.confirm.resolve(newData);
  //     this.toastrService.success('Tạo khách hàng mới thành công', 'Thành công');
  //   });
  // }

  async onToggleStatus(customerId: string) {
    const customer = await this.source.getAll().then(data => data.find(c => c.customerId === customerId));
    if (!customer) return;

    const isLocking = customer.status === 'Hoạt động';

    const dialogRef = this.dialogService.open(ConfirmDialogComponent, {
      context: {
        title: isLocking ? 'Chặn khách' : 'Bỏ chặn khách',
        message: isLocking
          ? `Bạn có chắc chắn muốn Chặn khách "${customer.name}"?`
          : `Bạn có chắc chắn muốn Bỏ chặn khách "${customer.name}"?`,
        mode: isLocking ? 'lock' : 'unlock',
      },
    });

    dialogRef.onClose.subscribe((result) => {
      if (!result?.confirmed) return;

      customer.status = isLocking ? 'Ngưng hoạt động' : 'Hoạt động';
      this.source.update(customer, customer);

      if (isLocking) {
        this.toastrService.warning(
          `Đã Chặn khách "${customer.name}". Lý do: ${result.reason}`,
          'Thành công'
        );
      } else {
        this.toastrService.success(`Đã Bỏ chặn khách "${customer.name}"`, 'Thành công');
      }
    });
  }

  onViewDetail() {
    if (!this.selectedCustomer) return;
    this.router.navigate(['branch/customer/customer-detail'], {
      state: { customer: this.selectedCustomer },
    });
  }

  async onCreateAccount(customer: any) {
    if (!customer || customer.accountStatus !== 'Chưa tạo tài khoản') return;
  
    const dialogRef = this.dialogService.open(ConfirmDialogComponent, {
      context: {
        title: 'Tạo tài khoản',
        message: `Bạn có chắc chắn muốn tạo tài khoản cho khách hàng "${customer.name}"?`,
       
      },
    });
  
    dialogRef.onClose.subscribe((result) => {
      if (!result?.confirmed) return;
  
      customer.accountStatus = 'Chưa đổi';
  
      this.source.update(customer, customer);
  
      this.toastrService.success(
        `Tài khoản đã được tạo!\n👤 Tên đăng nhập: ${customer.identityNumber}\n🔑 Mật khẩu: #MK12345678\n⏳ Nếu không đổi mật khẩu trong 1 giờ, tài khoản sẽ bị xóa.`,
        'Thành công',
        {
          duration: 8000,
          destroyByClick: true,
          preventDuplicates: true,
        }
      );
    });
  }



onChangePerPage(value: number) {
  this.pageSize = value;
  this.currentPage = 1;
  this.loadCustomers();  // Gọi API để load lại dữ liệu theo pageSize mới
}

onChangePage(page: number) {
  this.currentPage = page;
  this.loadCustomers();  // Gọi API để load dữ liệu theo trang mới
}

prevPage() {
  if (this.currentPage > 1) {
    this.currentPage--;
    this.loadCustomers();
  }
}

nextPage() {
  if (this.currentPage < this.totalPages) {
    this.currentPage++;
    this.loadCustomers();
  }
}
  
}
